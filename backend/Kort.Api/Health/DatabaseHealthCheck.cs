using Kort.Core.Data;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Kort.Api.Health;

public class DatabaseHealthCheck : IHealthCheck
{
    private readonly KortDbContext _context;

    public DatabaseHealthCheck(KortDbContext context)
    {
        _context = context;
    }

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var conectado = await _context.Database.CanConnectAsync(cancellationToken);
            return conectado
                ? HealthCheckResult.Healthy("Conexão com o PostgreSQL ativa.")
                : HealthCheckResult.Unhealthy("Não foi possível conectar ao PostgreSQL.");
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy("Erro ao verificar conexão com o PostgreSQL.", ex);
        }
    }
}
