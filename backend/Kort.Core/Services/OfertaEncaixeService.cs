using Kort.Core.Entities;
using Kort.Core.Enums;
using Kort.Core.Exceptions;
using Kort.Core.Integrations.Email;
using Kort.Core.Integrations.WhatsApp;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Kort.Core.Services;

public interface IOfertaEncaixeService
{
    Task<int> DispararParaVagaCanceladaAsync(Agendamento agendamentoCancelado, CancellationToken cancellationToken = default);
    Task<OfertaEncaixePublicaOutput?> ObterPorTokenAsync(string token);
    Task<ResultadoRespostaEncaixeOutput> AceitarAsync(string token, CancellationToken cancellationToken = default);
    Task<ResultadoRespostaEncaixeOutput> RecusarAsync(string token);
    Task<int> ExpirarOfertasVencidasAsync(CancellationToken cancellationToken = default);
}

public class OfertaEncaixeService : IOfertaEncaixeService
{
    private const int MaximoClientesPorVaga = 3;

    private readonly IOfertaEncaixeRepository _repository;
    private readonly IAgendamentoRepository _agendamentoRepository;
    private readonly IConfiguracaoRepository _configuracaoRepository;
    private readonly IEmailService _emailService;
    private readonly IWhatsAppService _whatsAppService;
    private readonly ITvService _tvService;
    private readonly IConfiguration _configuration;
    private readonly ILogger<OfertaEncaixeService> _logger;

    public OfertaEncaixeService(
        IOfertaEncaixeRepository repository,
        IAgendamentoRepository agendamentoRepository,
        IConfiguracaoRepository configuracaoRepository,
        IEmailService emailService,
        IWhatsAppService whatsAppService,
        ITvService tvService,
        IConfiguration configuration,
        ILogger<OfertaEncaixeService> logger)
    {
        _repository = repository;
        _agendamentoRepository = agendamentoRepository;
        _configuracaoRepository = configuracaoRepository;
        _emailService = emailService;
        _whatsAppService = whatsAppService;
        _tvService = tvService;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<int> DispararParaVagaCanceladaAsync(
        Agendamento agendamentoCancelado,
        CancellationToken cancellationToken = default)
    {
        var agoraUtc = DateTime.UtcNow;
        if (agendamentoCancelado.DataHoraInicio <= agoraUtc.AddMinutes(10))
            return 0;

        var duracaoVaga = agendamentoCancelado.DataHoraFim - agendamentoCancelado.DataHoraInicio;
        if (duracaoVaga <= TimeSpan.Zero)
            return 0;

        var config = await _configuracaoRepository.ObterAsync();
        if (config == null)
            return 0;

        var tz = FusoHorarioHelper.ObterTimeZone(config.FusoHorario);
        var dataLocal = DateOnly.FromDateTime(FusoHorarioHelper.ConverterUtcParaLocal(agendamentoCancelado.DataHoraInicio, tz));
        var (_, fimDiaUtc) = FusoHorarioHelper.ObterIntervaloDiaUtc(dataLocal, tz);

        var posteriores = await _repository.ObterCandidatosPosterioresNoDiaAsync(
            agendamentoCancelado.DataHoraInicio,
            fimDiaUtc,
            agendamentoCancelado.Id);

        var elegiveis = posteriores
            .Where(a => (a.DataHoraFim - a.DataHoraInicio) <= duracaoVaga)
            .Take(MaximoClientesPorVaga)
            .ToList();

        if (elegiveis.Count == 0)
            return 0;

        var minutosExpiracao = config.EncaixeExpiracaoMinutos > 0 ? config.EncaixeExpiracaoMinutos : 30;
        var limiteAntesDaVaga = agendamentoCancelado.DataHoraInicio.AddMinutes(-5);
        var expiraEm = agoraUtc.AddMinutes(minutosExpiracao);
        if (expiraEm > limiteAntesDaVaga)
            expiraEm = limiteAntesDaVaga;

        if (expiraEm <= agoraUtc.AddMinutes(1))
            return 0;

        var ofertasComToken = new List<(OfertaEncaixe Oferta, Agendamento Alvo, string TokenPuro)>();

        foreach (var alvo in elegiveis)
        {
            var duracaoAlvo = alvo.DataHoraFim - alvo.DataHoraInicio;
            var novoInicio = agendamentoCancelado.DataHoraInicio;
            var novoFim = novoInicio.Add(duracaoAlvo);

            if (await _agendamentoRepository.ExisteBloqueioConflitanteAsync(novoInicio, novoFim))
                continue;

            var tokenPuro = TokenGenerator.GerarTokenSeguro(32);
            var oferta = new OfertaEncaixe
            {
                AgendamentoCanceladoId = agendamentoCancelado.Id,
                AgendamentoAlvoId = alvo.Id,
                NovoInicioProposto = novoInicio,
                NovoFimProposto = novoFim,
                TokenResposta = TokenGenerator.GerarHashSha256(tokenPuro),
                Status = StatusOfertaEncaixe.Enviada,
                ExpiraEm = expiraEm
            };

            ofertasComToken.Add((oferta, alvo, tokenPuro));
        }

        if (ofertasComToken.Count == 0)
            return 0;

        await _repository.AdicionarVariosAsync(ofertasComToken.Select(x => x.Oferta));

        var frontendUrl = ObterUrlFrontend();
        var minutosRestantes = Math.Max(1, (int)Math.Round((expiraEm - agoraUtc).TotalMinutes));

        foreach (var (oferta, alvo, tokenPuro) in ofertasComToken)
        {
            var link = $"{frontendUrl}/encaixe/{Uri.EscapeDataString(tokenPuro)}";
            var atualTexto = FusoHorarioHelper.ConverterUtcParaLocal(alvo.DataHoraInicio, tz).ToString("dd/MM 'às' HH:mm");
            var novoTexto = FusoHorarioHelper.ConverterUtcParaLocal(oferta.NovoInicioProposto, tz).ToString("dd/MM 'às' HH:mm");
            var nomeCliente = alvo.Cliente?.Nome ?? "Cliente";

            if (!string.IsNullOrWhiteSpace(alvo.Cliente?.TelefoneWhatsApp))
            {
                await _whatsAppService.EnviarOfertaEncaixeAsync(
                    alvo.Cliente.TelefoneWhatsApp,
                    nomeCliente,
                    atualTexto,
                    novoTexto,
                    link,
                    cancellationToken);
            }

            if (!string.IsNullOrWhiteSpace(alvo.Cliente?.Email))
            {
                try
                {
                    await _emailService.EnviarOfertaEncaixeAsync(
                        alvo.Cliente.Email,
                        nomeCliente,
                        atualTexto,
                        novoTexto,
                        link,
                        minutosRestantes,
                        cancellationToken);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Falha ao enviar e-mail de oferta de encaixe para {Email}.", alvo.Cliente.Email);
                }
            }
        }

        return ofertasComToken.Count;
    }

    public async Task<OfertaEncaixePublicaOutput?> ObterPorTokenAsync(string token)
    {
        if (string.IsNullOrWhiteSpace(token))
            return null;

        var hash = TokenGenerator.GerarHashSha256(token.Trim());
        var oferta = await _repository.ObterPorTokenHashAsync(hash);
        if (oferta == null)
            return null;

        var agoraUtc = DateTime.UtcNow;
        var expirada = oferta.Status == StatusOfertaEncaixe.Expirada || oferta.ExpiraEm <= agoraUtc || oferta.NovoInicioProposto <= agoraUtc;
        var podeResponder = oferta.Status == StatusOfertaEncaixe.Enviada
            && !expirada
            && oferta.AgendamentoAlvo.Status == StatusAgendamento.Confirmado;

        var nomeCompleto = oferta.AgendamentoAlvo.Cliente?.Nome ?? "Cliente";
        var primeiroNome = nomeCompleto.Split(' ', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault() ?? "Cliente";

        return new OfertaEncaixePublicaOutput
        {
            PrimeiroNome = primeiroNome,
            HorarioAtualInicio = oferta.AgendamentoAlvo.DataHoraInicio,
            HorarioAtualFim = oferta.AgendamentoAlvo.DataHoraFim,
            NovoInicioProposto = oferta.NovoInicioProposto,
            NovoFimProposto = oferta.NovoFimProposto,
            ServicosResumo = string.Join(" + ", oferta.AgendamentoAlvo.Servicos.OrderBy(s => s.Id).Select(s => s.NomeCongelado)),
            Status = expirada && oferta.Status == StatusOfertaEncaixe.Enviada ? StatusOfertaEncaixe.Expirada.ToString() : oferta.Status.ToString(),
            ExpiraEm = oferta.ExpiraEm,
            Expirada = expirada,
            PodeResponder = podeResponder
        };
    }

    public async Task<ResultadoRespostaEncaixeOutput> AceitarAsync(string token, CancellationToken cancellationToken = default)
    {
        var hash = TokenGenerator.GerarHashSha256(token.Trim());
        var config = await _configuracaoRepository.ObterAsync();
        var tz = FusoHorarioHelper.ObterTimeZone(config?.FusoHorario);

        var (agendamentoId, clienteNome, horaAntiga, horaNova) =
            await _agendamentoRepository.ExecutarComLockAgendaAsync(async () =>
            {
                var oferta = await _repository.ObterPorTokenHashAsync(hash)
                    ?? throw new NaoEncontradoException("Proposta de encaixe não encontrada.");

                var agoraUtc = DateTime.UtcNow;
                if (oferta.Status == StatusOfertaEncaixe.Aceita)
                    throw new RegraNegocioException("Você já aceitou esta proposta de encaixe.");

                if (oferta.Status == StatusOfertaEncaixe.Recusada)
                    throw new RegraNegocioException("Esta proposta já foi recusada.");

                if (oferta.Status == StatusOfertaEncaixe.Expirada || oferta.ExpiraEm <= agoraUtc || oferta.NovoInicioProposto <= agoraUtc)
                {
                    oferta.Status = StatusOfertaEncaixe.Expirada;
                    await _repository.SalvarAsync();
                    throw new RegraNegocioException("Esta proposta de encaixe expirou ou já foi preenchida por outro cliente.");
                }

                var alvo = oferta.AgendamentoAlvo;
                if (alvo.Status != StatusAgendamento.Confirmado)
                    throw new RegraNegocioException("Seu agendamento original não está mais confirmado.");

                var conflitoBloqueio = await _agendamentoRepository.ExisteBloqueioConflitanteAsync(
                    oferta.NovoInicioProposto,
                    oferta.NovoFimProposto);
                var conflitoAgenda = await _agendamentoRepository.ExisteAgendamentoAtivoConflitanteAsync(
                    oferta.NovoInicioProposto,
                    oferta.NovoFimProposto,
                    alvo.Id);

                if (conflitoBloqueio || conflitoAgenda)
                {
                    oferta.Status = StatusOfertaEncaixe.Expirada;
                    await _repository.SalvarAsync();
                    throw new ConflitoException("Esta vaga já foi ocupada. Seu horário original continua mantido.");
                }

                var antigaTexto = FusoHorarioHelper.ConverterUtcParaLocal(alvo.DataHoraInicio, tz).ToString("HH:mm");
                var novaTexto = FusoHorarioHelper.ConverterUtcParaLocal(oferta.NovoInicioProposto, tz).ToString("dd/MM 'às' HH:mm");

                alvo.DataHoraInicio = oferta.NovoInicioProposto;
                alvo.DataHoraFim = oferta.NovoFimProposto;
                alvo.NotificacaoPreEnviada = false;
                alvo.NotificacaoPosEnviada = false;

                oferta.Status = StatusOfertaEncaixe.Aceita;

                var concorrentes = await _repository.ObterAtivasParaExpirarAsync(
                    oferta.AgendamentoCanceladoId,
                    oferta.AgendamentoAlvoId,
                    oferta.Id);
                foreach (var outra in concorrentes)
                    outra.Status = StatusOfertaEncaixe.Expirada;

                await _repository.SalvarAsync();
                return (alvo.Id, alvo.Cliente?.Nome ?? "Cliente", antigaTexto, novaTexto);
            }, cancellationToken);

        await _tvService.NotificarEventoAsync(new EventoNotificacaoOutput
        {
            Tipo = "Encaixe",
            Titulo = "Encaixe inteligente confirmado!",
            Mensagem = $"{clienteNome} antecipou o horário de {horaAntiga} para {horaNova}.",
            UrlDestino = "/admin/agenda",
            AgendamentoId = agendamentoId
        }, enviarWebPush: true, cancellationToken);

        return new ResultadoRespostaEncaixeOutput
        {
            Status = StatusOfertaEncaixe.Aceita.ToString(),
            Mensagem = $"Horário antecipado com sucesso para {horaNova}! Seu horário anterior foi liberado."
        };
    }

    public async Task<ResultadoRespostaEncaixeOutput> RecusarAsync(string token)
    {
        var hash = TokenGenerator.GerarHashSha256(token.Trim());
        var oferta = await _repository.ObterPorTokenHashAsync(hash)
            ?? throw new NaoEncontradoException("Proposta de encaixe não encontrada.");

        if (oferta.Status == StatusOfertaEncaixe.Aceita)
            throw new RegraNegocioException("Esta proposta já foi aceita anteriormente.");

        if (oferta.Status == StatusOfertaEncaixe.Enviada)
        {
            oferta.Status = StatusOfertaEncaixe.Recusada;
            await _repository.SalvarAsync();
        }

        return new ResultadoRespostaEncaixeOutput
        {
            Status = StatusOfertaEncaixe.Recusada.ToString(),
            Mensagem = "Sem problemas! Seu horário original continua mantido."
        };
    }

    public async Task<int> ExpirarOfertasVencidasAsync(CancellationToken cancellationToken = default)
    {
        var expiradas = await _repository.ObterExpiradasAsync(DateTime.UtcNow);
        if (expiradas.Count == 0)
            return 0;

        foreach (var item in expiradas)
            item.Status = StatusOfertaEncaixe.Expirada;

        await _repository.SalvarAsync();
        return expiradas.Count;
    }

    private string ObterUrlFrontend()
    {
        var origem = _configuration["App:FrontendUrl"] ?? "http://localhost:5173";
        return origem.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)[0].TrimEnd('/');
    }
}
