using Kort.Core.Enums;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.SignalR;

namespace Kort.Api.Hubs;

public class KortHub : Hub
{
    public const string GrupoBarbeiro = "barbeiro";
    public const string GrupoTv = "tv";

    private readonly ITvService _tvService;

    public KortHub(ITvService tvService)
    {
        _tvService = tvService;
    }

    public override async Task OnConnectedAsync()
    {
        var http = Context.GetHttpContext();
        var tvToken = http?.Request.Query["tvToken"].ToString();

        var ehBarbeiro = Context.User?.Identity?.IsAuthenticated == true
            && Context.User.IsInRole(nameof(PerfilUsuario.Barbeiro));

        if (ehBarbeiro)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, GrupoBarbeiro);
        }

        if (!string.IsNullOrWhiteSpace(tvToken))
        {
            var ip = http?.Connection.RemoteIpAddress?.ToString();
            var (valido, _) = await _tvService.ValidarTokenAsync(tvToken, ip);
            if (!valido && !ehBarbeiro)
            {
                Context.Abort();
                return;
            }

            if (valido)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, GrupoTv);
                var estado = await _tvService.ObterEstadoAsync();
                await Clients.Caller.SendAsync("EstadoTv", estado);
            }
        }
        else if (!ehBarbeiro)
        {
            Context.Abort();
            return;
        }

        await base.OnConnectedAsync();
    }
}

public class NotificacaoTempoRealService : INotificacaoTempoRealService
{
    private readonly IHubContext<KortHub> _hubContext;

    public NotificacaoTempoRealService(IHubContext<KortHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task EnviarAlertaAsync(
        EventoNotificacaoOutput evento,
        TvEstadoOutput estadoTv,
        CancellationToken cancellationToken = default)
    {
        var payload = new { evento, estadoTv };
        await Task.WhenAll(
            _hubContext.Clients.Group(KortHub.GrupoTv).SendAsync("EventoAlerta", payload, cancellationToken),
            _hubContext.Clients.Group(KortHub.GrupoBarbeiro).SendAsync("EventoAlerta", payload, cancellationToken));
    }

    public Task EnviarConfiguracaoTvAsync(TvEstadoOutput estadoTv, CancellationToken cancellationToken = default)
    {
        return _hubContext.Clients.Group(KortHub.GrupoTv)
            .SendAsync("ConfiguracaoTvAtualizada", estadoTv, cancellationToken);
    }

    public Task NotificarTokenTvRevogadoAsync(CancellationToken cancellationToken = default)
    {
        return _hubContext.Clients.Group(KortHub.GrupoTv)
            .SendAsync("TvTokenRevogado", cancellationToken);
    }
}
