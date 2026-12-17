using System.Text.Json;
using Kort.Core.Exceptions;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Kort.Api.Middlewares;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (KortException ex)
        {
            await EscreverRespostaAsync(context, ex.StatusCode, ex.Message);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException pgEx)
        {
            switch (pgEx.SqlState)
            {
                case PostgresErrorCodes.ExclusionViolation:
                    await EscreverRespostaAsync(context, StatusCodes.Status409Conflict, "Este horário não está mais disponível.");
                    break;

                case PostgresErrorCodes.UniqueViolation:
                    await EscreverRespostaAsync(context, StatusCodes.Status409Conflict, "Já existe um registro com os dados informados.");
                    break;

                case PostgresErrorCodes.ForeignKeyViolation:
                    await EscreverRespostaAsync(context, StatusCodes.Status400BadRequest, "Registro vinculado a outros dados ou referência inválida.");
                    break;

                default:
                    _logger.LogError(ex, "Erro de banco de dados ao processar {Path}.", context.Request.Path);
                    await EscreverRespostaAsync(context, StatusCodes.Status500InternalServerError, "Erro ao salvar os dados. Tente novamente.");
                    break;
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro inesperado ao processar {Path}.", context.Request.Path);
            await EscreverRespostaAsync(context, StatusCodes.Status500InternalServerError, "Ocorreu um erro interno no servidor.");
        }
    }

    private static async Task EscreverRespostaAsync(HttpContext context, int statusCode, string mensagem)
    {
        if (context.Response.HasStarted)
            return;

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json; charset=utf-8";

        var payload = JsonSerializer.Serialize(new { Mensagem = mensagem });
        await context.Response.WriteAsync(payload);
    }
}
