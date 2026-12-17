using System.Text;
using Kort.Api.BackgroundServices;
using Kort.Api.Health;
using Kort.Api.Hubs;
using Kort.Core.Data;
using Kort.Core.Enums;
using Kort.Core.Integrations.Email;
using Kort.Core.Integrations.WebPush;
using Kort.Core.Integrations.WhatsApp;
using Kort.Core.Repositories;
using Kort.Core.Security;
using Kort.Core.Services;
using Kort.Core.Utils;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace Kort.Api.Extensions;

public static class ServiceCollectionExtensions
{
    public const string PoliticaCorsPadrao = "KortCors";
    public const string PoliticaBarbeiro = "Barbeiro";
    public const string PoliticaCliente = "Cliente";
    public const string PoliticaClienteVerificado = "ClienteVerificado";

    public static IServiceCollection AdicionarServicosKort(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = ConnectionStringHelper.ObterConnectionString(configuration);

        services.AddDbContext<KortDbContext>(options =>
            options.UseNpgsql(connectionString, npgsql =>
                npgsql.MigrationsAssembly(typeof(KortDbContext).Assembly.FullName)));

        services.AddScoped<IConfiguracaoRepository, ConfiguracaoRepository>();
        services.AddScoped<IUsuarioRepository, UsuarioRepository>();
        services.AddScoped<IBannerRepository, BannerRepository>();
        services.AddScoped<IServicoRepository, ServicoRepository>();
        services.AddScoped<IExpedienteRepository, ExpedienteRepository>();
        services.AddScoped<IBloqueioHorarioRepository, BloqueioHorarioRepository>();
        services.AddScoped<IAgendamentoRepository, AgendamentoRepository>();
        services.AddScoped<IFinanceiroRepository, FinanceiroRepository>();
        services.AddScoped<IOfertaEncaixeRepository, OfertaEncaixeRepository>();

        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddHttpClient<IEmailService, EmailService>();
        services.AddHttpClient<IWhatsAppService, MetaWhatsAppService>();
        services.AddScoped<IWebPushService, WebPushService>();
        services.AddScoped<INotificacaoTempoRealService, NotificacaoTempoRealService>();
        services.AddScoped<ITvService, TvService>();

        services.AddScoped<IConfiguracaoService, ConfiguracaoService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IBannerService, BannerService>();
        services.AddScoped<IServicoService, ServicoService>();
        services.AddScoped<IExpedienteService, ExpedienteService>();
        services.AddScoped<IBloqueioHorarioService, BloqueioHorarioService>();
        services.AddScoped<IOfertaEncaixeService, OfertaEncaixeService>();
        services.AddScoped<IAgendamentoService, AgendamentoService>();
        services.AddScoped<IFinanceiroService, FinanceiroService>();

        services.AddSignalR();
        services.AddHostedService<ExpiracaoReservaWorker>();
        services.AddHostedService<NotificacaoAgendaWorker>();
        services.AddHostedService<ExpiracaoEncaixeWorker>();

        AdicionarAutenticacaoEAutorizacao(services, configuration);

        services.AddHealthChecks()
            .AddCheck<DatabaseHealthCheck>("postgresql");

        services.AddCors(options =>
        {
            var frontendUrl = configuration["App:FrontendUrl"] ?? "http://localhost:5173";
            var origens = frontendUrl
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

            options.AddPolicy(PoliticaCorsPadrao, policy =>
            {
                policy.WithOrigins(origens)
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials();
            });
        });

        return services;
    }

    private static void AdicionarAutenticacaoEAutorizacao(
        IServiceCollection services,
        IConfiguration configuration)
    {
        var secret = configuration["Jwt:Secret"];
        if (string.IsNullOrWhiteSpace(secret) || secret.Length < 32)
        {
            if (EF.IsDesignTime)
                secret = "CHAVE_TEMPORARIA_APENAS_PARA_EF_DESIGN_TIME_32_CHARS";
            else
                throw new InvalidOperationException("Jwt__Secret deve estar configurada com pelo menos 32 caracteres.");
        }

        var issuer = configuration["Jwt:Issuer"] ?? "Kort";
        var audience = configuration["Jwt:Audience"] ?? "Kort";

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = issuer,
                    ValidateAudience = true,
                    ValidAudience = audience,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)),
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromSeconds(30)
                };

                // SignalR envia o JWT via query string (?access_token=...) na conexão WebSocket.
                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        var accessToken = context.Request.Query["access_token"];
                        var path = context.HttpContext.Request.Path;
                        if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                            context.Token = accessToken;

                        return Task.CompletedTask;
                    }
                };
            });

        services.AddAuthorization(options =>
        {
            options.AddPolicy(PoliticaBarbeiro, policy =>
                policy.RequireRole(nameof(PerfilUsuario.Barbeiro)));

            options.AddPolicy(PoliticaCliente, policy =>
                policy.RequireRole(nameof(PerfilUsuario.Cliente)));

            options.AddPolicy(PoliticaClienteVerificado, policy =>
                policy.RequireRole(nameof(PerfilUsuario.Cliente))
                    .RequireClaim("email_verificado", "true"));
        });
    }
}
