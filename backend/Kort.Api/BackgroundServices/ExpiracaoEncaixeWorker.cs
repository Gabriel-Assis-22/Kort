using Kort.Core.Services;

namespace Kort.Api.BackgroundServices;

/// <summary>
/// Marca como Expirada as ofertas de encaixe inteligente cujo prazo ExpiraEm foi atingido.
/// </summary>
public class ExpiracaoEncaixeWorker : BackgroundService
{
    private static readonly TimeSpan IntervaloVerificacao = TimeSpan.FromSeconds(30);

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<ExpiracaoEncaixeWorker> _logger;

    public ExpiracaoEncaixeWorker(IServiceScopeFactory scopeFactory, ILogger<ExpiracaoEncaixeWorker> logger)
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
                var service = scope.ServiceProvider.GetRequiredService<IOfertaEncaixeService>();
                var expiradas = await service.ExpirarOfertasVencidasAsync(stoppingToken);

                if (expiradas > 0)
                    _logger.LogInformation("{Quantidade} oferta(s) de encaixe expirada(s).", expiradas);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao expirar ofertas de encaixe vencidas.");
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
