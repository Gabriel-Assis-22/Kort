using Microsoft.Extensions.Configuration;
using Npgsql;

namespace Kort.Core.Utils;

public static class ConnectionStringHelper
{
    public static string ObterConnectionString(IConfiguration configuration)
    {
        var databaseUrl = configuration["DATABASE_URL"]
            ?? Environment.GetEnvironmentVariable("DATABASE_URL");

        if (!string.IsNullOrWhiteSpace(databaseUrl))
            return ConverterDatabaseUrl(databaseUrl);

        var padrao = configuration.GetConnectionString("DefaultConnection");
        if (!string.IsNullOrWhiteSpace(padrao))
            return padrao;

        throw new InvalidOperationException(
            "Nenhuma string de conexão configurada. Defina DATABASE_URL ou ConnectionStrings__DefaultConnection.");
    }

    private static string ConverterDatabaseUrl(string databaseUrl)
    {
        if (!Uri.TryCreate(databaseUrl, UriKind.Absolute, out var uri))
            return databaseUrl;

        var credenciais = uri.UserInfo.Split(':', 2);
        var usuario = credenciais.Length > 0 ? Uri.UnescapeDataString(credenciais[0]) : string.Empty;
        var senha = credenciais.Length > 1 ? Uri.UnescapeDataString(credenciais[1]) : string.Empty;

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = uri.AbsolutePath.TrimStart('/'),
            Username = usuario,
            Password = senha,
            SslMode = uri.Host.Contains('.') ? SslMode.Require : SslMode.Prefer
        };

        return builder.ConnectionString;
    }
}
