using Kort.Core.Enums;
using Kort.Core.Exceptions;
using Kort.Core.Input;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;

namespace Kort.Core.Services;

public interface IFinanceiroService
{
    Task<LancamentoFinanceiroOutput> FecharAtendimentoAsync(int agendamentoId, FecharAtendimentoInput input);
    Task<LancamentoFinanceiroOutput> BaixarFiadoAsync(int lancamentoId, BaixarFiadoInput input);
    Task<IEnumerable<LancamentoFinanceiroOutput>> ObterLancamentosAsync(
        DateOnly? dataInicio,
        DateOnly? dataFim,
        StatusPagamento? status,
        bool incluirCanceladosSemTaxa = false);
    Task<FiadoResumoOutput> ObterFiadosAsync();
    Task<DashboardFinanceiroOutput> ObterDashboardAsync(string? periodo, DateOnly? dataInicio, DateOnly? dataFim);
}

public class FinanceiroService : IFinanceiroService
{
    private readonly IFinanceiroRepository _repository;
    private readonly IConfiguracaoRepository _configuracaoRepository;
    private readonly ITvService _tvService;

    public FinanceiroService(
        IFinanceiroRepository repository,
        IConfiguracaoRepository configuracaoRepository,
        ITvService tvService)
    {
        _repository = repository;
        _configuracaoRepository = configuracaoRepository;
        _tvService = tvService;
    }

    public async Task<LancamentoFinanceiroOutput> FecharAtendimentoAsync(int agendamentoId, FecharAtendimentoInput input)
    {
        if (!Enum.IsDefined(input.Acao))
            throw new RegraNegocioException("Ação de fechamento inválida.");

        if (input.FormaPagamento.HasValue && !Enum.IsDefined(input.FormaPagamento.Value))
            throw new RegraNegocioException("Forma de pagamento inválida.");

        var lancamento = await _repository.ObterPorAgendamentoIdAsync(agendamentoId)
            ?? throw new NaoEncontradoException("Lançamento financeiro do agendamento não encontrado.");

        var ag = lancamento.Agendamento;
        if (ag.Status is StatusAgendamento.Cancelado or StatusAgendamento.NaoCompareceu)
            throw new RegraNegocioException("Não é possível fechar o pagamento de um agendamento cancelado ou com falta.");

        if (ag.Status == StatusAgendamento.AguardandoTaxa)
            throw new RegraNegocioException("Confirme o pagamento da taxa antes de fechar o atendimento.");

        if (lancamento.StatusPagamento is StatusPagamento.Pago or StatusPagamento.PagoComAjuste or StatusPagamento.TaxaRetida)
            throw new RegraNegocioException("Este atendimento já possui pagamento encerrado.");

        if (lancamento.StatusPagamento == StatusPagamento.Fiado)
            throw new RegraNegocioException("Este atendimento está em Fiado. Use a opção de baixa de fiado.");

        var agoraUtc = DateTime.UtcNow;
        ag.Status = StatusAgendamento.Concluido;

        switch (input.Acao)
        {
            case AcaoFechamento.Confirmar:
                lancamento.StatusPagamento = StatusPagamento.Pago;
                lancamento.ValorFinalPago = lancamento.ValorPrevisto;
                lancamento.FormaPagamento = input.FormaPagamento;
                lancamento.DataBaixa = agoraUtc;
                break;

            case AcaoFechamento.Ajustar:
                if (!input.ValorFinalPago.HasValue)
                    throw new RegraNegocioException("Informe o valor final cobrado para realizar o ajuste.");

                lancamento.ValorFinalPago = input.ValorFinalPago.Value;
                lancamento.StatusPagamento = input.ValorFinalPago.Value == lancamento.ValorPrevisto
                    ? StatusPagamento.Pago
                    : StatusPagamento.PagoComAjuste;
                lancamento.FormaPagamento = input.FormaPagamento;
                lancamento.DataBaixa = agoraUtc;
                break;

            case AcaoFechamento.Fiado:
                lancamento.StatusPagamento = StatusPagamento.Fiado;
                lancamento.ValorFinalPago = null;
                lancamento.FormaPagamento = null;
                lancamento.DataBaixa = null;
                break;
        }

        if (!string.IsNullOrWhiteSpace(input.Observacao))
            lancamento.Observacao = input.Observacao.Trim();

        await _repository.SalvarAsync();
        await _tvService.NotificarConfiguracaoAtualizadaAsync();
        return lancamento.ParaOutput();
    }

    public async Task<LancamentoFinanceiroOutput> BaixarFiadoAsync(int lancamentoId, BaixarFiadoInput input)
    {
        if (!Enum.IsDefined(input.FormaPagamento))
            throw new RegraNegocioException("Forma de pagamento inválida.");

        var lancamento = await _repository.ObterPorIdAsync(lancamentoId)
            ?? throw new NaoEncontradoException("Lançamento financeiro não encontrado.");

        if (lancamento.StatusPagamento != StatusPagamento.Fiado)
            throw new RegraNegocioException("Somente lançamentos em Fiado podem receber baixa por esta ação.");

        var valorFinal = input.ValorFinalPago ?? lancamento.ValorPrevisto;
        lancamento.ValorFinalPago = valorFinal;
        lancamento.StatusPagamento = valorFinal == lancamento.ValorPrevisto
            ? StatusPagamento.Pago
            : StatusPagamento.PagoComAjuste;
        lancamento.FormaPagamento = input.FormaPagamento;
        lancamento.DataBaixa = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(input.Observacao))
            lancamento.Observacao = input.Observacao.Trim();

        await _repository.SalvarAsync();
        return lancamento.ParaOutput();
    }

    public async Task<IEnumerable<LancamentoFinanceiroOutput>> ObterLancamentosAsync(
        DateOnly? dataInicio,
        DateOnly? dataFim,
        StatusPagamento? status,
        bool incluirCanceladosSemTaxa = false)
    {
        var tz = await ObterTimeZoneAsync();
        DateTime? inicioUtc = dataInicio.HasValue
            ? FusoHorarioHelper.ConverterLocalParaUtc(dataInicio.Value.ToDateTime(TimeOnly.MinValue), tz)
            : null;
        DateTime? fimUtc = dataFim.HasValue
            ? FusoHorarioHelper.ConverterLocalParaUtc(dataFim.Value.AddDays(1).ToDateTime(TimeOnly.MinValue), tz)
            : null;

        var itens = await _repository.ObterLancamentosAsync(inicioUtc, fimUtc, status, incluirCanceladosSemTaxa);
        return itens.Select(l => l.ParaOutput());
    }

    public async Task<FiadoResumoOutput> ObterFiadosAsync()
    {
        var abertos = await _repository.ObterFiadosAbertosAsync();
        var clientes = abertos
            .GroupBy(l => l.Agendamento.ClienteId)
            .Select(g =>
            {
                var primeiro = g.First().Agendamento.Cliente;
                var itens = g.Select(l => l.ParaOutput()).ToList();
                return new ClienteFiadoOutput
                {
                    ClienteId = g.Key,
                    ClienteNome = primeiro.Nome,
                    ClienteTelefone = primeiro.TelefoneWhatsApp,
                    Quantidade = itens.Count,
                    TotalEmAberto = itens.Sum(i => i.ValorRestante),
                    Itens = itens
                };
            })
            .OrderByDescending(c => c.TotalEmAberto)
            .ToList();

        return new FiadoResumoOutput
        {
            TotalGeralEmAberto = clientes.Sum(c => c.TotalEmAberto),
            TotalClientes = clientes.Count,
            Clientes = clientes
        };
    }

    public async Task<DashboardFinanceiroOutput> ObterDashboardAsync(
        string? periodo,
        DateOnly? dataInicio,
        DateOnly? dataFim)
    {
        var tz = await ObterTimeZoneAsync();
        var hojeLocal = DateOnly.FromDateTime(FusoHorarioHelper.ConverterUtcParaLocal(DateTime.UtcNow, tz));

        DateOnly iniLocal;
        DateOnly fimLocal;

        if (dataInicio.HasValue && dataFim.HasValue)
        {
            iniLocal = dataInicio.Value;
            fimLocal = dataFim.Value;
            if (fimLocal < iniLocal)
                throw new RegraNegocioException("A data final deve ser maior ou igual à data inicial.");
            if (fimLocal.DayNumber - iniLocal.DayNumber > 366)
                throw new RegraNegocioException("O período máximo de consulta é de 366 dias.");
        }
        else
        {
            fimLocal = hojeLocal;
            iniLocal = (periodo ?? "mensal").Trim().ToLowerInvariant() switch
            {
                "diario" => hojeLocal,
                "semanal" => hojeLocal.AddDays(-6),
                _ => hojeLocal.AddDays(-29)
            };
        }

        var inicioUtc = FusoHorarioHelper.ConverterLocalParaUtc(iniLocal.ToDateTime(TimeOnly.MinValue), tz);
        var fimUtc = FusoHorarioHelper.ConverterLocalParaUtc(fimLocal.AddDays(1).ToDateTime(TimeOnly.MinValue), tz);

        var agendamentos = await _repository.ObterAgendamentosComFinanceiroAsync(inicioUtc, fimUtc);

        decimal bruto = 0m;
        decimal liquido = 0m;
        decimal liquidoAtendimentos = 0m;
        decimal totalAReceber = 0m;
        decimal totalFiado = 0m;
        decimal totalTaxasRetidas = 0m;
        var qtdPagos = 0;
        var qtdCanceladosOuFaltas = 0;

        var buckets = new Dictionary<DateOnly, (decimal Bruto, decimal Liquido, int Qtd)>();
        for (var d = iniLocal; d <= fimLocal; d = d.AddDays(1))
            buckets[d] = (0m, 0m, 0);

        var formas = new Dictionary<string, (int Qtd, decimal Total)>();
        var servicos = new Dictionary<string, (int Qtd, decimal Receita)>(StringComparer.OrdinalIgnoreCase);

        foreach (var ag in agendamentos)
        {
            var lanc = ag.LancamentoFinanceiro;
            var diaLocal = DateOnly.FromDateTime(FusoHorarioHelper.ConverterUtcParaLocal(ag.DataHoraInicio, tz));
            decimal brutoItem = 0m;
            decimal liquidoItem = 0m;
            var contouAtendimento = 0;

            if (ag.Status is StatusAgendamento.Cancelado or StatusAgendamento.NaoCompareceu)
                qtdCanceladosOuFaltas++;

            if (ag.Status == StatusAgendamento.Concluido && lanc != null)
            {
                brutoItem += lanc.ValorPrevisto;
                contouAtendimento = 1;

                foreach (var s in ag.Servicos)
                {
                    var atual = servicos.GetValueOrDefault(s.NomeCongelado);
                    servicos[s.NomeCongelado] = (atual.Qtd + 1, atual.Receita + s.PrecoCongelado);
                }
            }

            if (lanc != null)
            {
                switch (lanc.StatusPagamento)
                {
                    case StatusPagamento.Pago:
                    case StatusPagamento.PagoComAjuste:
                        var pago = lanc.ValorFinalPago ?? 0m;
                        liquidoItem += pago;
                        liquidoAtendimentos += pago;
                        qtdPagos++;

                        var chaveForma = lanc.FormaPagamento?.ToString() ?? "NaoInformada";
                        var fAtual = formas.GetValueOrDefault(chaveForma);
                        formas[chaveForma] = (fAtual.Qtd + 1, fAtual.Total + pago);
                        break;

                    case StatusPagamento.TaxaRetida:
                        var retida = lanc.ValorFinalPago ?? lanc.ValorTaxaPaga;
                        brutoItem += retida;
                        liquidoItem += retida;
                        totalTaxasRetidas += retida;
                        break;

                    case StatusPagamento.Fiado:
                        var abertoFiado = Math.Max(0m, lanc.ValorPrevisto - lanc.ValorTaxaPaga);
                        totalFiado += abertoFiado;
                        totalAReceber += abertoFiado;
                        break;

                    case StatusPagamento.Pendente:
                        if (ag.Status is StatusAgendamento.Confirmado or StatusAgendamento.EmAndamento or StatusAgendamento.Concluido)
                        {
                            totalAReceber += Math.Max(0m, lanc.ValorPrevisto - lanc.ValorTaxaPaga);
                        }
                        break;
                }
            }

            bruto += brutoItem;
            liquido += liquidoItem;

            if (buckets.TryGetValue(diaLocal, out var b))
                buckets[diaLocal] = (b.Bruto + brutoItem, b.Liquido + liquidoItem, b.Qtd + contouAtendimento);
        }

        var totalAg = agendamentos.Count;
        var taxaCancelamento = totalAg > 0
            ? Math.Round((decimal)qtdCanceladosOuFaltas / totalAg * 100m, 1, MidpointRounding.AwayFromZero)
            : 0m;

        var ticketMedio = qtdPagos > 0
            ? Math.Round(liquidoAtendimentos / qtdPagos, 2, MidpointRounding.AwayFromZero)
            : 0m;

        return new DashboardFinanceiroOutput
        {
            DataInicio = iniLocal.ToString("yyyy-MM-dd"),
            DataFim = fimLocal.ToString("yyyy-MM-dd"),
            FaturamentoBruto = bruto,
            FaturamentoLiquido = liquido,
            TotalAReceber = totalAReceber,
            TotalFiado = totalFiado,
            TotalTaxasRetidas = totalTaxasRetidas,
            TicketMedio = ticketMedio,
            QuantidadeAtendimentosPagos = qtdPagos,
            TotalAgendamentosPeriodo = totalAg,
            TotalCanceladosOuFaltas = qtdCanceladosOuFaltas,
            TaxaCancelamentoPercentual = taxaCancelamento,
            EvolucaoDiaria = buckets
                .OrderBy(k => k.Key)
                .Select(k => new PontoEvolucaoFinanceiraOutput
                {
                    Data = k.Key.ToString("yyyy-MM-dd"),
                    Label = k.Key.ToString("dd/MM"),
                    Bruto = k.Value.Bruto,
                    Liquido = k.Value.Liquido,
                    Quantidade = k.Value.Qtd
                })
                .ToList(),
            ServicosMaisRealizados = servicos
                .OrderByDescending(s => s.Value.Qtd)
                .ThenByDescending(s => s.Value.Receita)
                .Take(6)
                .Select(s => new ServicoRankingOutput
                {
                    Nome = s.Key,
                    Quantidade = s.Value.Qtd,
                    ReceitaTotal = s.Value.Receita
                })
                .ToList(),
            PorFormaPagamento = formas
                .OrderByDescending(f => f.Value.Total)
                .Select(f => new FormaPagamentoResumoOutput
                {
                    Forma = f.Key,
                    Quantidade = f.Value.Qtd,
                    Total = f.Value.Total
                })
                .ToList()
        };
    }

    private async Task<TimeZoneInfo> ObterTimeZoneAsync()
    {
        var config = await _configuracaoRepository.ObterAsync();
        return FusoHorarioHelper.ObterTimeZone(config?.FusoHorario);
    }
}
