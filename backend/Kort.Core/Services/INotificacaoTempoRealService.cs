using Kort.Core.Output;

namespace Kort.Core.Services;

/// <summary>
/// Contrato desacoplado implementado em Kort.Api usando IHubContext&lt;KortHub&gt;,
/// mantendo Kort.Core sem dependência direta do ASP.NET Core SignalR.
/// </summary>
public interface INotificacaoTempoRealService
{
    Task EnviarAlertaAsync(EventoNotificacaoOutput evento, TvEstadoOutput estadoTv, CancellationToken cancellationToken = default);
    Task EnviarConfiguracaoTvAsync(TvEstadoOutput estadoTv, CancellationToken cancellationToken = default);
    Task NotificarTokenTvRevogadoAsync(CancellationToken cancellationToken = default);
}
