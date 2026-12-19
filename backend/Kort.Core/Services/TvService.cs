using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using Kort.Core.Enums;
using Kort.Core.Integrations.WebPush;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;
using Microsoft.Extensions.Logging;

namespace Kort.Core.Services;

public interface ITvService
{
    Task<(bool Valido, bool Bloqueado)> ValidarTokenAsync(string? token, string? ipCliente = null);
    Task<TvEstadoOutput> ObterEstadoAsync();
    Task NotificarEventoAsync(EventoNotificacaoOutput evento, bool enviarWebPush = true, CancellationToken cancellationToken = default);
    Task NotificarConfiguracaoAtualizadaAsync(CancellationToken cancellationToken = default);
    Task NotificarTokenRevogadoAsync(CancellationToken cancellationToken = default);
}

public class TvService : ITvService
{
    private readonly IConfiguracaoRepository _configuracaoRepository;
    private readonly IAgendamentoRepository _agendamentoRepository;
    private readonly INotificacaoTempoRealService _tempoReal;
    private readonly IWebPushService _webPush;
    private readonly ILogger<TvService> _logger;

    public TvService(
        IConfiguracaoRepository configuracaoRepository,
        IAgendamentoRepository agendamentoRepository,
        INotificacaoTempoRealService tempoReal,
        IWebPushService webPush,
        ILogger<TvService> logger)
    {
        _configuracaoRepository = configuracaoRepository;
        _agendamentoRepository = agendamentoRepository;
        _tempoReal = tempoReal;
        _webPush = webPush;
        _logger = logger;
    }

    private const int MaxTentativasPin = 10;
    private static readonly TimeSpan JanelaBloqueioPin = TimeSpan.FromMinutes(5);
    private static readonly ConcurrentDictionary<string, (int Falhas, DateTime ExpiraEmUtc)> TentativasPinPorIp = new();

    public async Task<(bool Valido, bool Bloqueado)> ValidarTokenAsync(string? token, string? ipCliente = null)
    {
        var chaveIp = string.IsNullOrWhiteSpace(ipCliente) ? "desconhecido" : ipCliente.Trim();
        var agoraUtc = DateTime.UtcNow;

        if (TentativasPinPorIp.TryGetValue(chaveIp, out var registro))
        {
            if (registro.ExpiraEmUtc <= agoraUtc)
            {
                TentativasPinPorIp.TryRemove(chaveIp, out _);
            }
            else if (registro.Falhas >= MaxTentativasPin)
            {
                return (false, true);
            }
        }

        if (string.IsNullOrWhiteSpace(token))
        {
            RegistrarFalhaPin(chaveIp, agoraUtc);
            return (false, false);
        }

        var config = await _configuracaoRepository.ObterAsync();
        if (config == null || string.IsNullOrWhiteSpace(config.TvTokenAcesso))
            return (false, false);

        var recebido = Encoding.UTF8.GetBytes(token.Trim());
        var esperado = Encoding.UTF8.GetBytes(config.TvTokenAcesso);
        var valido = recebido.Length == esperado.Length && CryptographicOperations.FixedTimeEquals(recebido, esperado);

        if (valido)
        {
            TentativasPinPorIp.TryRemove(chaveIp, out _);
            return (true, false);
        }

        var falhas = RegistrarFalhaPin(chaveIp, agoraUtc);
        return (false, falhas >= MaxTentativasPin);
    }

    private static int RegistrarFalhaPin(string chaveIp, DateTime agoraUtc)
    {
        var atualizado = TentativasPinPorIp.AddOrUpdate(
            chaveIp,
            _ => (1, agoraUtc.Add(JanelaBloqueioPin)),
            (_, atual) => atual.ExpiraEmUtc <= agoraUtc
                ? (1, agoraUtc.Add(JanelaBloqueioPin))
                : (atual.Falhas + 1, atual.ExpiraEmUtc));
        return atualizado.Falhas;
    }

    public async Task<TvEstadoOutput> ObterEstadoAsync()
    {
        var config = await _configuracaoRepository.ObterAsync();
        var tz = FusoHorarioHelper.ObterTimeZone(config?.FusoHorario);
        var agoraUtc = DateTime.UtcNow;
        var hojeLocal = DateOnly.FromDateTime(FusoHorarioHelper.ConverterUtcParaLocal(agoraUtc, tz));
        var (inicioDiaUtc, fimDiaUtc) = FusoHorarioHelper.ObterIntervaloDiaUtc(hojeLocal, tz);

        var agendamentosHoje = await _agendamentoRepository.ObterTodosAsync(inicioDiaUtc, fimDiaUtc, null);

        var ativosRestantes = agendamentosHoje
            .Where(a =>
                (a.Status == StatusAgendamento.AguardandoTaxa ||
                 a.Status == StatusAgendamento.Confirmado ||
                 a.Status == StatusAgendamento.EmAndamento)
                && a.DataHoraFim >= agoraUtc.AddMinutes(-15))
            .OrderBy(a => a.DataHoraInicio)
            .Take(8)
            .ToList();

        var proximos = ativosRestantes.Select(a =>
        {
            var iniLocal = FusoHorarioHelper.ConverterUtcParaLocal(a.DataHoraInicio, tz);
            var fimLocal = FusoHorarioHelper.ConverterUtcParaLocal(a.DataHoraFim, tz);
            return new TvAtendimentoOutput
            {
                Id = a.Id,
                ClienteNome = a.Cliente?.Nome ?? "Cliente",
                ServicosResumo = string.Join(" + ", a.Servicos.OrderBy(s => s.Id).Select(s => s.NomeCongelado)),
                DataHoraInicio = a.DataHoraInicio,
                DataHoraFim = a.DataHoraFim,
                HoraInicioLocal = iniLocal.ToString("HH:mm"),
                HoraFimLocal = fimLocal.ToString("HH:mm"),
                Status = a.Status.ToString(),
                ObservacaoCliente = a.ObservacaoCliente
            };
        }).ToList();

        var recados = proximos
            .Where(p => !string.IsNullOrWhiteSpace(p.ObservacaoCliente))
            .Select(p => new TvRecadoOutput
            {
                AgendamentoId = p.Id,
                ClienteNome = p.ClienteNome,
                HoraInicioLocal = p.HoraInicioLocal,
                Mensagem = p.ObservacaoCliente!
            })
            .ToList();

        return new TvEstadoOutput
        {
            NomeBarbearia = config?.Nome ?? "Kort Barbearia",
            LogoUrl = config?.LogoUrl,
            CorBase60 = config?.CorBase60 ?? "#161a1d",
            CorSecundaria30 = config?.CorSecundaria30 ?? "#d3d3d3",
            CorDestaque10 = config?.CorDestaque10 ?? "#660708",
            EstiloSuperficie = config?.EstiloSuperficie.ToString() ?? "Glass",
            ExibirArteBarbeiro = config?.ExibirArteBarbeiro ?? true,
            TvYoutubeUrl = config?.TvYoutubeUrl,
            TvOverlayDuracaoSegundos = config?.TvOverlayDuracaoSegundos ?? 45,
            TvSomAtivo = config?.TvSomAtivo ?? true,
            FusoHorario = config?.FusoHorario ?? "America/Sao_Paulo",
            AtualizadoEmUtc = agoraUtc,
            ProximosAtendimentos = proximos,
            Recados = recados
        };
    }

    public async Task NotificarEventoAsync(
        EventoNotificacaoOutput evento,
        bool enviarWebPush = true,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var estado = await ObterEstadoAsync();
            await _tempoReal.EnviarAlertaAsync(evento, estado, cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Falha ao emitir evento SignalR ({Tipo}).", evento.Tipo);
        }

        if (enviarWebPush)
        {
            try
            {
                await _webPush.EnviarParaBarbeiroAsync(evento, cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Falha ao disparar Web Push ({Tipo}).", evento.Tipo);
            }
        }
    }

    public async Task NotificarConfiguracaoAtualizadaAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            var estado = await ObterEstadoAsync();
            await _tempoReal.EnviarConfiguracaoTvAsync(estado, cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Falha ao atualizar configuração da TV via SignalR.");
        }
    }

    public async Task NotificarTokenRevogadoAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            await _tempoReal.NotificarTokenTvRevogadoAsync(cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Falha ao notificar revogação de token da TV.");
        }
    }
}
