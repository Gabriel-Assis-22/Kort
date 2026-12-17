using Kort.Core.Services;

namespace Kort.Api.BackgroundServices;

/// <summary>
/// Cancela automaticamente agendamentos em AguardandoTaxa cujo tempo limite de pagamento expirou,
/// liberando o horário na agenda.
/// </summary>
public class ExpiracaoReservaWorker : BackgroundService
{
    private static readonly TimeSpan IntervaloVerificacao = TimeSpan.FromSeconds(30);

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<ExpiracaoReservaWorker> _logger;

    public ExpiracaoReservaWorker(IServiceScopeFactory scopeFactory, ILogger<ExpiracaoReservaWorker> logger)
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
                var expirados = await service.ExpirarReservasVencidasAsync(stoppingToken);

                if (expirados > 0)
                    _logger.LogInformation("{Quantidade} reserva(s) expirada(s) por falta de pagamento da taxa.", expirados);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao verificar reservas vencidas.");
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
