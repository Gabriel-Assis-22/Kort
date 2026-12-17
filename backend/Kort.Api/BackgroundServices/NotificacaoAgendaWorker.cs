using Kort.Core.Services;

namespace Kort.Api.BackgroundServices;

/// <summary>
/// Dispara alertas pré-atendimento (X minutos antes) e o gatilho interativo de confirmação
/// pós-atendimento (assim que DataHoraFim é atingido) via SignalR e Web Push.
/// </summary>
public class NotificacaoAgendaWorker : BackgroundService
{
    private static readonly TimeSpan IntervaloVerificacao = TimeSpan.FromSeconds(30);

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<NotificacaoAgendaWorker> _logger;

    public NotificacaoAgendaWorker(IServiceScopeFactory scopeFactory, ILogger<NotificacaoAgendaWorker> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(IntervaloVerificacao);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await using var scope = _scopeFactory.CreateAsyncScope();
                var service = scope.ServiceProvider.GetRequiredService<IAgendamentoService>();
                var (pre, pos) = await service.ProcessarNotificacoesAgendaAsync(stoppingToken);

                if (pre > 0 || pos > 0)
                {
                    _logger.LogInformation(
                        "Notificações processadas: {Pre} pré-atendimento, {Pos} pós-atendimento.",
                        pre,
                        pos);
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao processar notificações automáticas da agenda.");
            }

            try
            {
                await timer.WaitForNextTickAsync(stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }
        }
    }
}
