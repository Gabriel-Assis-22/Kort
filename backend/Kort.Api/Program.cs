using System.Text.Json;
using System.Text.Json.Serialization;
using Kort.Api.Extensions;
using Kort.Api.Hubs;
using Kort.Api.Middlewares;
using Kort.Core.Data;
using Kort.Core.Data.Seed;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;

EnvFileLoader.CarregarSeExistir();

var builder = WebApplication.CreateBuilder(args);

var porta = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(porta) && int.TryParse(porta, out var portaNumero))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{portaNumero}");
}

builder.Services
    .AddControllers(options =>
    {
        // Preserva o sufixo "Async" para que CreatedAtAction(nameof(ObterPorIdAsync), ...) resolva corretamente.
        options.SuppressAsyncSuffixInActionNames = false;
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new()
    {
        Title = "Kort API",
        Version = "v1",
        Description = "API de agendamento e gestão para barbearia (Kort)."
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Informe o token JWT obtido no login (sem prefixo 'Bearer')."
    });

    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = []
    });
});

builder.Services.AdicionarServicosKort(builder.Configuration);

var app = builder.Build();

app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "Kort API v1");
    });
}

app.UseCors(ServiceCollectionExtensions.PoliticaCorsPadrao);

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<KortHub>("/hubs/kort");

app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResponseWriter = async (context, report) =>
    {
        context.Response.ContentType = "application/json; charset=utf-8";
        var resposta = new
        {
            status = report.Status.ToString(),
            horarioUtc = DateTime.UtcNow,
            verificacoes = report.Entries.ToDictionary(
                e => e.Key,
                e => new { status = e.Value.Status.ToString(), descricao = e.Value.Description })
        };
        await context.Response.WriteAsync(JsonSerializer.Serialize(resposta));
    }
});

if (!EF.IsDesignTime)
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<KortDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    await DbInitializer.InicializarAsync(dbContext, app.Configuration, logger);
}

app.Run();
