using System.Globalization;
using Kort.Core.Entities;
using Kort.Core.Enums;
using Kort.Core.Exceptions;
using Kort.Core.Input;
using Kort.Core.Integrations.Email;
using Kort.Core.Integrations.WhatsApp;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;
using Microsoft.Extensions.Logging;

namespace Kort.Core.Services;

/// <summary>
/// Toda a lógica de disponibilidade e criação de agendamentos fica isolada nesta interface
/// para reuso direto por um futuro webhook de Chatbot WhatsApp.
/// </summary>
public interface IAgendamentoService
{
    Task<DisponibilidadeOutput> ObterHorariosDisponiveisAsync(DateOnly data, IEnumerable<int> servicoIds);
    Task<AgendamentoOutput> CriarAsync(int clienteId, CriarAgendamentoInput input, CancellationToken cancellationToken = default);
    Task<AgendamentoOutput?> ObterPorIdAsync(int id, int usuarioId, bool ehBarbeiro);
    Task<IEnumerable<AgendamentoOutput>> ObterMeusAsync(int clienteId);
    Task<IEnumerable<AgendamentoOutput>> ObterTodosAsync(DateOnly? dataInicio, DateOnly? dataFim, StatusAgendamento? status);
    Task<AgendamentoOutput> ConfirmarTaxaAsync(int id, CancellationToken cancellationToken = default);
    Task<AgendamentoOutput> RecusarTaxaAsync(int id, CancellationToken cancellationToken = default);
    Task<AgendamentoOutput> AtualizarStatusAsync(int id, StatusAgendamento novoStatus, CancellationToken cancellationToken = default);
    Task<ResultadoCancelamentoOutput> CancelarPeloClienteAsync(int id, int clienteId, CancellationToken cancellationToken = default);
    Task<AgendamentoOutput> AtualizarObservacaoAsync(int id, int clienteId, string? observacao);
    Task<int> ExpirarReservasVencidasAsync(CancellationToken cancellationToken = default);
    Task<(int PreEnviadas, int PosEnviadas)> ProcessarNotificacoesAgendaAsync(CancellationToken cancellationToken = default);
}

public class AgendamentoService : IAgendamentoService
{
    private static readonly CultureInfo CulturaPtBr = new("pt-BR");

    private readonly IAgendamentoRepository _repository;
    private readonly IConfiguracaoRepository _configuracaoRepository;
    private readonly IUsuarioRepository _usuarioRepository;
    private readonly ITvService _tvService;
    private readonly IEmailService _emailService;
    private readonly IWhatsAppService _whatsAppService;
    private readonly IOfertaEncaixeService _ofertaEncaixeService;
    private readonly ILogger<AgendamentoService> _logger;

    public AgendamentoService(
        IAgendamentoRepository repository,
        IConfiguracaoRepository configuracaoRepository,
        IUsuarioRepository usuarioRepository,
        ITvService tvService,
        IEmailService emailService,
        IWhatsAppService whatsAppService,
        IOfertaEncaixeService ofertaEncaixeService,
        ILogger<AgendamentoService> logger)
    {
        _repository = repository;
        _configuracaoRepository = configuracaoRepository;
        _usuarioRepository = usuarioRepository;
        _tvService = tvService;
        _emailService = emailService;
        _whatsAppService = whatsAppService;
        _ofertaEncaixeService = ofertaEncaixeService;
        _logger = logger;
    }

    public async Task<DisponibilidadeOutput> ObterHorariosDisponiveisAsync(DateOnly data, IEnumerable<int> servicoIds)
    {
        var idsUnicos = servicoIds.Distinct().ToList();
        if (idsUnicos.Count == 0)
            throw new RegraNegocioException("Selecione ao menos um serviço.");

        var servicos = await _repository.ObterServicosAtivosPorIdsAsync(idsUnicos);
        if (servicos.Count != idsUnicos.Count)
            throw new RegraNegocioException("Um ou mais serviços selecionados não existem ou estão inativos.");

        var config = await ObterConfiguracaoObrigatoriaAsync();
        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);
        var duracaoTotal = servicos.Sum(s => s.DuracaoMinutos);
        var valorTotal = servicos.Sum(s => s.Preco);
        var valorTaxa = CalcularValorTaxa(config, valorTotal);
        var passoMinutos = Math.Clamp(config.IntervaloGradeMinutos, 5, 120);

        var resposta = new DisponibilidadeOutput
        {
            Data = data.ToString("yyyy-MM-dd"),
            FusoHorario = config.FusoHorario,
            DuracaoTotalMinutos = duracaoTotal,
            ValorTotalPrevisto = valorTotal,
            TaxaAgendamentoAtiva = config.TaxaAgendamentoAtiva && valorTaxa > 0,
            ValorTaxaPrevista = valorTaxa
        };

        var expediente = await _repository.ObterExpedientePorDiaAsync((int)data.DayOfWeek);
        if (expediente == null || !expediente.Ativo || expediente.HoraFim <= expediente.HoraInicio)
        {
            resposta.MotivoIndisponibilidade = "Barbearia fechada neste dia.";
            return resposta;
        }

        var (diaInicioUtc, diaFimUtc) = FusoHorarioHelper.ObterIntervaloDiaUtc(data, tz);
        var bloqueios = await _repository.ObterBloqueiosNoIntervaloAsync(diaInicioUtc, diaFimUtc);
        var agendamentosAtivos = await _repository.ObterAtivosNoIntervaloAsync(diaInicioUtc, diaFimUtc);

        DateTime? pausaInicioUtc = null;
        DateTime? pausaFimUtc = null;
        if (expediente.PausaInicio.HasValue && expediente.PausaFim.HasValue && expediente.PausaFim > expediente.PausaInicio)
        {
            pausaInicioUtc = FusoHorarioHelper.ConverterLocalParaUtc(data.ToDateTime(expediente.PausaInicio.Value), tz);
            pausaFimUtc = FusoHorarioHelper.ConverterLocalParaUtc(data.ToDateTime(expediente.PausaFim.Value), tz);
        }

        var agoraUtc = DateTime.UtcNow;
        var cursorLocal = data.ToDateTime(expediente.HoraInicio);
        var limiteLocal = data.ToDateTime(expediente.HoraFim);

        while (cursorLocal.AddMinutes(duracaoTotal) <= limiteLocal)
        {
            var fimSlotLocal = cursorLocal.AddMinutes(duracaoTotal);
            var inicioSlotUtc = FusoHorarioHelper.ConverterLocalParaUtc(cursorLocal, tz);
            var fimSlotUtc = FusoHorarioHelper.ConverterLocalParaUtc(fimSlotLocal, tz);

            var livre = inicioSlotUtc > agoraUtc
                && (!pausaInicioUtc.HasValue || !(inicioSlotUtc < pausaFimUtc!.Value && fimSlotUtc > pausaInicioUtc.Value))
                && !bloqueios.Any(b => b.DataHoraInicio < fimSlotUtc && b.DataHoraFim > inicioSlotUtc)
                && !agendamentosAtivos.Any(a => a.DataHoraInicio < fimSlotUtc && a.DataHoraFim > inicioSlotUtc);

            if (livre)
            {
                resposta.Horarios.Add(new HorarioDisponivelOutput
                {
                    DataHoraInicioUtc = inicioSlotUtc,
                    DataHoraFimUtc = fimSlotUtc,
                    HoraInicioLocal = cursorLocal.ToString("HH:mm"),
                    HoraFimLocal = fimSlotLocal.ToString("HH:mm")
                });
            }

            cursorLocal = cursorLocal.AddMinutes(passoMinutos);
        }

        if (resposta.Horarios.Count == 0)
            resposta.MotivoIndisponibilidade = "Não há horários disponíveis para esta data e combinação de serviços.";

        return resposta;
    }

    public async Task<AgendamentoOutput> CriarAsync(
        int clienteId,
        CriarAgendamentoInput input,
        CancellationToken cancellationToken = default)
    {
        var idsUnicos = input.ServicoIds.Distinct().ToList();
        if (idsUnicos.Count == 0)
            throw new RegraNegocioException("Selecione ao menos um serviço.");

        var inicioUtc = ValidacaoHelper.ParaUtc(input.DataHoraInicio);
        var config = await ObterConfiguracaoObrigatoriaAsync();
        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);

        var idCriado = await _repository.ExecutarComLockAgendaAsync(async () =>
        {
            var cliente = await _usuarioRepository.ObterPorIdAsync(clienteId)
                ?? throw new NaoEncontradoException("Cliente não encontrado.");

            if (!cliente.EmailVerificado)
                throw new AcessoNegadoException("Confirme seu e-mail antes de realizar um agendamento.");

            var servicos = await _repository.ObterServicosAtivosPorIdsAsync(idsUnicos);
            if (servicos.Count != idsUnicos.Count)
                throw new RegraNegocioException("Um ou mais serviços selecionados não existem ou estão inativos.");

            var duracaoTotal = servicos.Sum(s => s.DuracaoMinutos);
            var valorTotal = servicos.Sum(s => s.Preco);
            var fimUtc = inicioUtc.AddMinutes(duracaoTotal);

            if (inicioUtc <= DateTime.UtcNow)
                throw new RegraNegocioException("Escolha um horário futuro para o agendamento.");

            var inicioLocal = FusoHorarioHelper.ConverterUtcParaLocal(inicioUtc, tz);
            var dataLocal = DateOnly.FromDateTime(inicioLocal);
            var expediente = await _repository.ObterExpedientePorDiaAsync((int)dataLocal.DayOfWeek);

            if (expediente == null || !expediente.Ativo)
                throw new RegraNegocioException("A barbearia não atende no dia selecionado.");

            var aberturaUtc = FusoHorarioHelper.ConverterLocalParaUtc(dataLocal.ToDateTime(expediente.HoraInicio), tz);
            var fechamentoUtc = FusoHorarioHelper.ConverterLocalParaUtc(dataLocal.ToDateTime(expediente.HoraFim), tz);
            if (inicioUtc < aberturaUtc || fimUtc > fechamentoUtc)
                throw new RegraNegocioException("O horário selecionado está fora do expediente de atendimento.");

            if (expediente.PausaInicio.HasValue && expediente.PausaFim.HasValue)
            {
                var pausaInicioUtc = FusoHorarioHelper.ConverterLocalParaUtc(dataLocal.ToDateTime(expediente.PausaInicio.Value), tz);
                var pausaFimUtc = FusoHorarioHelper.ConverterLocalParaUtc(dataLocal.ToDateTime(expediente.PausaFim.Value), tz);
                if (inicioUtc < pausaFimUtc && fimUtc > pausaInicioUtc)
                    throw new RegraNegocioException("O horário selecionado coincide com o intervalo/pausa da barbearia.");
            }

            if (await _repository.ExisteBloqueioConflitanteAsync(inicioUtc, fimUtc))
                throw new ConflitoException("Este horário está bloqueado na agenda do barbeiro.");

            if (await _repository.ExisteAgendamentoAtivoConflitanteAsync(inicioUtc, fimUtc))
                throw new ConflitoException("Este horário não está mais disponível.");

            var valorTaxa = CalcularValorTaxa(config, valorTotal);
            var exigirTaxa = config.TaxaAgendamentoAtiva && valorTaxa > 0;

            if (exigirTaxa &&
                (string.IsNullOrWhiteSpace(config.ChavePix) ||
                 string.IsNullOrWhiteSpace(config.PixNomeRecebedor) ||
                 string.IsNullOrWhiteSpace(config.PixCidade)))
            {
                throw new RegraNegocioException("Chave Pix da barbearia não configurada. Contate o barbeiro.");
            }

            var agendamento = new Agendamento
            {
                ClienteId = clienteId,
                DataHoraInicio = inicioUtc,
                DataHoraFim = fimUtc,
                ObservacaoCliente = string.IsNullOrWhiteSpace(input.ObservacaoCliente) ? null : input.ObservacaoCliente.Trim(),
                Status = exigirTaxa ? StatusAgendamento.AguardandoTaxa : StatusAgendamento.Confirmado,
                ValorTotalPrevisto = valorTotal,
                ValorTaxaPrevista = valorTaxa,
                Servicos = servicos.Select(s => new AgendamentoServico
                {
                    ServicoId = s.Id,
                    NomeCongelado = s.Nome,
                    PrecoCongelado = s.Preco,
                    DuracaoCongelada = s.DuracaoMinutos
                }).ToList()
            };

            await _repository.AdicionarAsync(agendamento);

            string? brCode = null;
            if (exigirTaxa)
            {
                brCode = PixBrCodeGenerator.Gerar(
                    config.ChavePix!,
                    config.PixNomeRecebedor!,
                    config.PixCidade!,
                    valorTaxa,
                    $"KORT{agendamento.Id}");
            }

            var lancamento = new LancamentoFinanceiro
            {
                AgendamentoId = agendamento.Id,
                ValorPrevisto = valorTotal,
                ValorTaxaPaga = 0m,
                StatusPagamento = StatusPagamento.Pendente,
                PixBrCodeCopiaECola = brCode
            };

            await _repository.AdicionarLancamentoAsync(lancamento);
            return agendamento.Id;
        }, cancellationToken);

        var criado = await _repository.ObterPorIdAsync(idCriado)
            ?? throw new NaoEncontradoException("Agendamento criado não encontrado.");

        var output = criado.ParaOutput(config.TaxaExpiracaoMinutos);
        var horaLocal = FusoHorarioHelper.ConverterUtcParaLocal(criado.DataHoraInicio, tz).ToString("dd/MM 'às' HH:mm");
        var resumoServicos = string.Join(" + ", output.Servicos.Select(s => s.Nome));

        await _tvService.NotificarEventoAsync(new EventoNotificacaoOutput
        {
            Tipo = "NovoAgendamento",
            Titulo = criado.Status == StatusAgendamento.AguardandoTaxa
                ? "Novo agendamento (aguardando Pix)"
                : "Novo agendamento confirmado",
            Mensagem = $"{output.ClienteNome} — {resumoServicos} ({horaLocal}).",
            UrlDestino = "/admin/agenda",
            AgendamentoId = criado.Id
        }, enviarWebPush: true, cancellationToken);

        await ExecutarSemFalharAsync(async () =>
        {
            if (!string.IsNullOrWhiteSpace(output.ClienteEmail))
            {
                await _emailService.EnviarConfirmacaoAgendamentoAsync(
                    output.ClienteEmail,
                    output.ClienteNome,
                    horaLocal,
                    resumoServicos,
                    $"R$ {output.ValorTotalPrevisto.ToString("N2", CulturaPtBr)}",
                    criado.Status == StatusAgendamento.AguardandoTaxa,
                    cancellationToken);
            }
        }, "e-mail de confirmação de agendamento");

        return output;
    }

    public async Task<AgendamentoOutput?> ObterPorIdAsync(int id, int usuarioId, bool ehBarbeiro)
    {
        var agendamento = await _repository.ObterPorIdAsync(id);
        if (agendamento == null)
            return null;

        if (!ehBarbeiro && agendamento.ClienteId != usuarioId)
            throw new AcessoNegadoException("Você não tem permissão para visualizar este agendamento.");

        var config = await ObterConfiguracaoObrigatoriaAsync();
        return agendamento.ParaOutput(config.TaxaExpiracaoMinutos);
    }

    public async Task<IEnumerable<AgendamentoOutput>> ObterMeusAsync(int clienteId)
    {
        var config = await ObterConfiguracaoObrigatoriaAsync();
        var itens = await _repository.ObterPorClienteAsync(clienteId);
        return itens.Select(a => a.ParaOutput(config.TaxaExpiracaoMinutos));
    }

    public async Task<IEnumerable<AgendamentoOutput>> ObterTodosAsync(
        DateOnly? dataInicio,
        DateOnly? dataFim,
        StatusAgendamento? status)
    {
        var config = await ObterConfiguracaoObrigatoriaAsync();
        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);

        DateTime? inicioUtc = dataInicio.HasValue
            ? FusoHorarioHelper.ConverterLocalParaUtc(dataInicio.Value.ToDateTime(TimeOnly.MinValue), tz)
            : null;
        DateTime? fimUtc = dataFim.HasValue
            ? FusoHorarioHelper.ConverterLocalParaUtc(dataFim.Value.AddDays(1).ToDateTime(TimeOnly.MinValue), tz)
            : null;

        var itens = await _repository.ObterTodosAsync(inicioUtc, fimUtc, status);
        return itens.Select(a => a.ParaOutput(config.TaxaExpiracaoMinutos));
    }

    public async Task<AgendamentoOutput> ConfirmarTaxaAsync(int id, CancellationToken cancellationToken = default)
    {
        var config = await ObterConfiguracaoObrigatoriaAsync();

        var agendamento = await _repository.ExecutarComLockAgendaAsync(async () =>
        {
            var item = await _repository.ObterPorIdAsync(id)
                ?? throw new NaoEncontradoException("Agendamento não encontrado.");

            if (item.Status != StatusAgendamento.AguardandoTaxa)
                throw new RegraNegocioException("Somente agendamentos aguardando taxa podem ter o pagamento confirmado.");

            item.Status = StatusAgendamento.Confirmado;
            if (item.LancamentoFinanceiro != null)
                item.LancamentoFinanceiro.ValorTaxaPaga = item.ValorTaxaPrevista;

            await _repository.SalvarAsync();
            return item;
        }, cancellationToken);

        var output = agendamento.ParaOutput(config.TaxaExpiracaoMinutos);
        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);
        var horaLocal = FusoHorarioHelper.ConverterUtcParaLocal(agendamento.DataHoraInicio, tz).ToString("dd/MM 'às' HH:mm");

        await _tvService.NotificarEventoAsync(new EventoNotificacaoOutput
        {
            Tipo = "TaxaConfirmada",
            Titulo = "Taxa Pix confirmada",
            Mensagem = $"Horário de {output.ClienteNome} confirmado na agenda.",
            UrlDestino = "/admin/agenda",
            AgendamentoId = output.Id
        }, enviarWebPush: false, cancellationToken);

        await ExecutarSemFalharAsync(async () =>
        {
            if (!string.IsNullOrWhiteSpace(output.ClienteEmail))
            {
                await _emailService.EnviarConfirmacaoAgendamentoAsync(
                    output.ClienteEmail,
                    output.ClienteNome,
                    horaLocal,
                    string.Join(" + ", output.Servicos.Select(s => s.Nome)),
                    $"R$ {output.ValorTotalPrevisto.ToString("N2", CulturaPtBr)}",
                    aguardandoTaxa: false,
                    cancellationToken);
            }
        }, "e-mail de confirmação após taxa");

        return output;
    }

    public async Task<AgendamentoOutput> RecusarTaxaAsync(int id, CancellationToken cancellationToken = default)
    {
        var config = await ObterConfiguracaoObrigatoriaAsync();

        var agendamento = await _repository.ExecutarComLockAgendaAsync(async () =>
        {
            var item = await _repository.ObterPorIdAsync(id)
                ?? throw new NaoEncontradoException("Agendamento não encontrado.");

            if (item.Status != StatusAgendamento.AguardandoTaxa)
                throw new RegraNegocioException("Somente agendamentos aguardando taxa podem ser recusados.");

            item.Status = StatusAgendamento.Cancelado;
            if (item.LancamentoFinanceiro != null)
                item.LancamentoFinanceiro.Observacao = "Taxa não confirmada — reserva cancelada pelo barbeiro.";

            await _repository.SalvarAsync();
            return item;
        }, cancellationToken);

        var output = agendamento.ParaOutput(config.TaxaExpiracaoMinutos);
        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);
        var horaLocal = FusoHorarioHelper.ConverterUtcParaLocal(agendamento.DataHoraInicio, tz).ToString("dd/MM 'às' HH:mm");

        await _tvService.NotificarEventoAsync(new EventoNotificacaoOutput
        {
            Tipo = "Cancelamento",
            Titulo = "Reserva recusada",
            Mensagem = $"Reserva de {output.ClienteNome} foi cancelada e o horário liberado.",
            UrlDestino = "/admin/agenda",
            AgendamentoId = output.Id
        }, enviarWebPush: false, cancellationToken);

        await ExecutarSemFalharAsync(async () =>
        {
            if (!string.IsNullOrWhiteSpace(output.ClienteEmail))
            {
                await _emailService.EnviarCancelamentoAgendamentoAsync(
                    output.ClienteEmail,
                    output.ClienteNome,
                    horaLocal,
                    "A taxa de reserva não foi confirmada e o horário foi liberado.",
                    cancellationToken);
            }
        }, "e-mail de reserva recusada");

        return output;
    }

    public async Task<AgendamentoOutput> AtualizarStatusAsync(
        int id,
        StatusAgendamento novoStatus,
        CancellationToken cancellationToken = default)
    {
        if (!Enum.IsDefined(novoStatus))
            throw new RegraNegocioException("Status inválido.");

        var config = await ObterConfiguracaoObrigatoriaAsync();

        var agendamento = await _repository.ExecutarComLockAgendaAsync(async () =>
        {
            var item = await _repository.ObterPorIdAsync(id)
                ?? throw new NaoEncontradoException("Agendamento não encontrado.");

            if (item.Status is StatusAgendamento.Cancelado or StatusAgendamento.NaoCompareceu)
                throw new RegraNegocioException("Não é possível alterar o status de um agendamento já encerrado/cancelado.");

            if (item.Status == StatusAgendamento.AguardandoTaxa &&
                novoStatus is StatusAgendamento.EmAndamento or StatusAgendamento.Concluido)
            {
                throw new RegraNegocioException("Confirme o pagamento da taxa antes de iniciar ou concluir o atendimento.");
            }

            if (novoStatus == StatusAgendamento.AguardandoTaxa && item.Status != StatusAgendamento.AguardandoTaxa)
                throw new RegraNegocioException("Não é possível retornar o agendamento para AguardandoTaxa.");

            item.Status = novoStatus;

            if (item.LancamentoFinanceiro != null && item.LancamentoFinanceiro.ValorTaxaPaga > 0)
            {
                if (novoStatus == StatusAgendamento.NaoCompareceu)
                {
                    item.LancamentoFinanceiro.StatusPagamento = StatusPagamento.TaxaRetida;
                    item.LancamentoFinanceiro.ValorFinalPago = item.LancamentoFinanceiro.ValorTaxaPaga;
                    item.LancamentoFinanceiro.DataBaixa = DateTime.UtcNow;
                    item.LancamentoFinanceiro.Observacao = "Taxa retida por não comparecimento do cliente.";
                }
                else if (novoStatus == StatusAgendamento.Cancelado)
                {
                    item.LancamentoFinanceiro.Observacao = "Cancelado pelo barbeiro — estorno manual da taxa se aplicável.";
                }
            }

            await _repository.SalvarAsync();
            return item;
        }, cancellationToken);

        var output = agendamento.ParaOutput(config.TaxaExpiracaoMinutos);
        var ehCancelamento = novoStatus == StatusAgendamento.Cancelado;

        await _tvService.NotificarEventoAsync(new EventoNotificacaoOutput
        {
            Tipo = ehCancelamento ? "Cancelamento" : "AtualizacaoAgenda",
            Titulo = ehCancelamento ? "Agendamento cancelado" : "Agenda atualizada",
            Mensagem = $"{output.ClienteNome} — status: {novoStatus}.",
            UrlDestino = "/admin/agenda",
            ExibirOverlayTv = ehCancelamento,
            AgendamentoId = output.Id
        }, enviarWebPush: false, cancellationToken);

        if (ehCancelamento)
        {
            var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);
            var horaLocal = FusoHorarioHelper.ConverterUtcParaLocal(agendamento.DataHoraInicio, tz).ToString("dd/MM 'às' HH:mm");

            await ExecutarSemFalharAsync(async () =>
            {
                if (!string.IsNullOrWhiteSpace(output.ClienteEmail))
                {
                    await _emailService.EnviarCancelamentoAgendamentoAsync(
                        output.ClienteEmail,
                        output.ClienteNome,
                        horaLocal,
                        agendamento.LancamentoFinanceiro?.Observacao,
                        cancellationToken);
                }
            }, "e-mail de cancelamento pelo barbeiro");

            await ExecutarSemFalharAsync(
                () => _ofertaEncaixeService.DispararParaVagaCanceladaAsync(agendamento, cancellationToken),
                "disparo de encaixe inteligente");
        }

        return output;
    }

    public async Task<ResultadoCancelamentoOutput> CancelarPeloClienteAsync(
        int id,
        int clienteId,
        CancellationToken cancellationToken = default)
    {
        var config = await ObterConfiguracaoObrigatoriaAsync();
        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);
        var clienteNome = "Cliente";
        string? clienteEmail = null;
        string? obsCancelamento = null;
        var horaLocal = string.Empty;
        Agendamento? agendamentoCancelado = null;
        var eraConfirmado = false;

        var resultado = await _repository.ExecutarComLockAgendaAsync(async () =>
        {
            var item = await _repository.ObterPorIdAsync(id)
                ?? throw new NaoEncontradoException("Agendamento não encontrado.");

            clienteNome = item.Cliente?.Nome ?? "Cliente";
            clienteEmail = item.Cliente?.Email;
            horaLocal = FusoHorarioHelper.ConverterUtcParaLocal(item.DataHoraInicio, tz).ToString("dd/MM 'às' HH:mm");
            agendamentoCancelado = item;
            eraConfirmado = item.Status == StatusAgendamento.Confirmado;

            if (item.ClienteId != clienteId)
                throw new AcessoNegadoException("Você não tem permissão para cancelar este agendamento.");

            if (item.Status is not (StatusAgendamento.AguardandoTaxa or StatusAgendamento.Confirmado))
                throw new RegraNegocioException("Este agendamento não pode mais ser cancelado.");

            var agoraUtc = DateTime.UtcNow;
            var taxaRetida = false;
            var valorTaxaRetida = 0m;

            item.Status = StatusAgendamento.Cancelado;

            if (item.LancamentoFinanceiro != null && item.LancamentoFinanceiro.ValorTaxaPaga > 0)
            {
                var antecedencia = item.DataHoraInicio - agoraUtc;
                var limitePolitica = TimeSpan.FromHours(config.HorasAntecedenciaCancelamento);

                if (antecedencia < limitePolitica)
                {
                    taxaRetida = true;
                    valorTaxaRetida = item.LancamentoFinanceiro.ValorTaxaPaga;
                    item.LancamentoFinanceiro.StatusPagamento = StatusPagamento.TaxaRetida;
                    item.LancamentoFinanceiro.ValorFinalPago = valorTaxaRetida;
                    item.LancamentoFinanceiro.DataBaixa = agoraUtc;
                    item.LancamentoFinanceiro.Observacao =
                        $"Taxa retida por cancelamento com menos de {config.HorasAntecedenciaCancelamento}h de antecedência.";
                }
                else
                {
                    item.LancamentoFinanceiro.Observacao =
                        "Cancelado dentro do prazo — estorno manual da taxa pelo barbeiro.";
                }
            }

            await _repository.SalvarAsync();
            obsCancelamento = item.LancamentoFinanceiro?.Observacao;

            var mensagem = taxaRetida
                ? "Agendamento cancelado. Como o cancelamento ocorreu fora do prazo da política, a taxa paga ficou retida."
                : "Agendamento cancelado com sucesso.";

            return new ResultadoCancelamentoOutput
            {
                AgendamentoId = item.Id,
                TaxaRetida = taxaRetida,
                ValorTaxaRetida = valorTaxaRetida,
                Mensagem = mensagem
            };
        }, cancellationToken);

        await _tvService.NotificarEventoAsync(new EventoNotificacaoOutput
        {
            Tipo = "Cancelamento",
            Titulo = "Agendamento cancelado pelo cliente",
            Mensagem = $"{clienteNome} cancelou o horário de {horaLocal}.",
            UrlDestino = "/admin/agenda",
            AgendamentoId = resultado.AgendamentoId
        }, enviarWebPush: true, cancellationToken);

        await ExecutarSemFalharAsync(async () =>
        {
            if (!string.IsNullOrWhiteSpace(clienteEmail))
            {
                await _emailService.EnviarCancelamentoAgendamentoAsync(
                    clienteEmail,
                    clienteNome,
                    horaLocal,
                    obsCancelamento,
                    cancellationToken);
            }
        }, "e-mail de cancelamento pelo cliente");

        if (eraConfirmado && agendamentoCancelado != null)
        {
            await ExecutarSemFalharAsync(
                () => _ofertaEncaixeService.DispararParaVagaCanceladaAsync(agendamentoCancelado, cancellationToken),
                "disparo de encaixe inteligente");
        }

        return resultado;
    }

    public async Task<AgendamentoOutput> AtualizarObservacaoAsync(int id, int clienteId, string? observacao)
    {
        var item = await _repository.ObterPorIdAsync(id)
            ?? throw new NaoEncontradoException("Agendamento não encontrado.");

        if (item.ClienteId != clienteId)
            throw new AcessoNegadoException("Você não tem permissão para editar este recado.");

        if (item.Status is not (StatusAgendamento.AguardandoTaxa or StatusAgendamento.Confirmado or StatusAgendamento.EmAndamento))
            throw new RegraNegocioException("Só é possível alterar o recado de agendamentos ativos.");

        item.ObservacaoCliente = string.IsNullOrWhiteSpace(observacao) ? null : observacao.Trim();
        await _repository.SalvarAsync();

        var config = await ObterConfiguracaoObrigatoriaAsync();
        var output = item.ParaOutput(config.TaxaExpiracaoMinutos);

        if (!string.IsNullOrWhiteSpace(item.ObservacaoCliente))
        {
            await _tvService.NotificarEventoAsync(new EventoNotificacaoOutput
            {
                Tipo = "Recado",
                Titulo = $"Recado de {output.ClienteNome}",
                Mensagem = item.ObservacaoCliente,
                UrlDestino = "/admin/agenda",
                AgendamentoId = item.Id
            }, enviarWebPush: true);
        }
        else
        {
            await _tvService.NotificarConfiguracaoAtualizadaAsync();
        }

        return output;
    }

    public async Task<int> ExpirarReservasVencidasAsync(CancellationToken cancellationToken = default)
    {
        var config = await _configuracaoRepository.ObterAsync();
        var expiracaoMinutos = config?.TaxaExpiracaoMinutos > 0 ? config.TaxaExpiracaoMinutos : 30;
        var limiteUtc = DateTime.UtcNow.AddMinutes(-expiracaoMinutos);

        var expirados = await _repository.ExecutarComLockAgendaAsync(async () =>
        {
            var vencidos = await _repository.ObterAguardandoTaxaVencidosAsync(limiteUtc);
            if (vencidos.Count == 0)
                return 0;

            foreach (var item in vencidos)
            {
                item.Status = StatusAgendamento.Cancelado;
                if (item.LancamentoFinanceiro != null)
                    item.LancamentoFinanceiro.Observacao = "Reserva cancelada automaticamente por expiração do prazo de pagamento da taxa.";
            }

            await _repository.SalvarAsync();
            return vencidos.Count;
        }, cancellationToken);

        if (expirados > 0)
            await _tvService.NotificarConfiguracaoAtualizadaAsync(cancellationToken);

        return expirados;
    }

    public async Task<(int PreEnviadas, int PosEnviadas)> ProcessarNotificacoesAgendaAsync(
        CancellationToken cancellationToken = default)
    {
        var config = await _configuracaoRepository.ObterAsync();
        if (config == null)
            return (0, 0);

        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);
        var agoraUtc = DateTime.UtcNow;
        var eventosPre = new List<EventoNotificacaoOutput>();
        var lembretesCliente = new List<(string Nome, string? Email, string? Telefone, string DataHora, string Servicos)>();
        var eventosPos = new List<EventoNotificacaoOutput>();

        if (config.MinutosAlertaPreAtendimento > 0)
        {
            var limitePre = agoraUtc.AddMinutes(config.MinutosAlertaPreAtendimento);
            var pendentesPre = await _repository.ObterPendentesNotificacaoPreAsync(agoraUtc, limitePre);

            foreach (var ag in pendentesPre)
            {
                ag.NotificacaoPreEnviada = true;
                var inicioLocal = FusoHorarioHelper.ConverterUtcParaLocal(ag.DataHoraInicio, tz);
                var hora = inicioLocal.ToString("HH:mm");
                var dataHora = inicioLocal.ToString("dd/MM 'às' HH:mm");
                var servicos = string.Join(" + ", ag.Servicos.OrderBy(s => s.Id).Select(s => s.NomeCongelado));
                var nomeCliente = ag.Cliente?.Nome ?? "Cliente";

                eventosPre.Add(new EventoNotificacaoOutput
                {
                    Tipo = "PreAtendimento",
                    Titulo = $"Próximo cliente às {hora}",
                    Mensagem = $"{nomeCliente} — {servicos}.",
                    UrlDestino = "/admin/agenda",
                    AgendamentoId = ag.Id
                });

                lembretesCliente.Add((nomeCliente, ag.Cliente?.Email, ag.Cliente?.TelefoneWhatsApp, dataHora, servicos));
            }

            if (pendentesPre.Count > 0)
                await _repository.SalvarAsync();
        }

        var pendentesPos = await _repository.ObterPendentesNotificacaoPosAsync(agoraUtc);
        foreach (var ag in pendentesPos)
        {
            ag.NotificacaoPosEnviada = true;
            var servicos = string.Join(" + ", ag.Servicos.OrderBy(s => s.Id).Select(s => s.NomeCongelado));
            var valorTexto = ag.ValorTotalPrevisto.ToString("N2", new System.Globalization.CultureInfo("pt-BR"));
            eventosPos.Add(new EventoNotificacaoOutput
            {
                Tipo = "PosAtendimento",
                Titulo = "Confirmar pagamento do atendimento",
                Mensagem = $"O atendimento de {ag.Cliente?.Nome ?? "Cliente"} ({servicos}) no valor de R$ {valorTexto} foi pago? Deseja ajustar?",
                UrlDestino = $"/admin/agenda?fechar={ag.Id}",
                AgendamentoId = ag.Id,
                ClienteNome = ag.Cliente?.Nome ?? "Cliente",
                ServicosResumo = servicos,
                ValorPrevisto = ag.ValorTotalPrevisto,
                ValorTaxaPaga = ag.LancamentoFinanceiro?.ValorTaxaPaga ?? 0m
            });
        }

        if (pendentesPos.Count > 0)
            await _repository.SalvarAsync();

        foreach (var ev in eventosPre)
            await _tvService.NotificarEventoAsync(ev, enviarWebPush: true, cancellationToken);

        foreach (var lembrete in lembretesCliente)
        {
            if (!string.IsNullOrWhiteSpace(lembrete.Email))
            {
                await ExecutarSemFalharAsync(
                    () => _emailService.EnviarLembretePreAtendimentoAsync(
                        lembrete.Email!, lembrete.Nome, lembrete.DataHora, lembrete.Servicos, cancellationToken),
                    "e-mail de lembrete pré-atendimento");
            }

            if (!string.IsNullOrWhiteSpace(lembrete.Telefone))
            {
                await ExecutarSemFalharAsync(
                    () => _whatsAppService.EnviarLembretePreAtendimentoAsync(
                        lembrete.Telefone!, lembrete.Nome, lembrete.DataHora, lembrete.Servicos, cancellationToken),
                    "WhatsApp de lembrete pré-atendimento");
            }
        }

        foreach (var ev in eventosPos)
            await _tvService.NotificarEventoAsync(ev, enviarWebPush: true, cancellationToken);

        return (eventosPre.Count, eventosPos.Count);
    }

    private async Task ExecutarSemFalharAsync(Func<Task> acao, string descricao)
    {
        try
        {
            await acao();
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Falha não bloqueante ao executar {Descricao}.", descricao);
        }
    }

    private async Task<BarbeariaConfig> ObterConfiguracaoObrigatoriaAsync()
    {
        return await _configuracaoRepository.ObterAsync()
            ?? throw new NaoEncontradoException("Configuração da barbearia não encontrada.");
    }

    private static decimal CalcularValorTaxa(BarbeariaConfig config, decimal valorTotal)
    {
        if (!config.TaxaAgendamentoAtiva || config.TaxaValor <= 0)
            return 0m;

        if (config.TaxaTipo == TipoTaxa.Percentual)
            return Math.Round(valorTotal * (config.TaxaValor / 100m), 2, MidpointRounding.AwayFromZero);

        return valorTotal > 0 ? Math.Min(config.TaxaValor, valorTotal) : config.TaxaValor;
    }
}
