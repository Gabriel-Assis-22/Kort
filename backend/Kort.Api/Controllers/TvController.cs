using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TvController : ControllerBase
{
    private readonly ITvService _service;

    public TvController(ITvService service)
    {
        _service = service;
    }

    [HttpGet("estado")]
    public async Task<ActionResult<TvEstadoOutput>> ObterEstadoAsync([FromQuery] string? token, [FromQuery] string? pin)
    {
        var headerToken = Request.Headers["X-Tv-Token"].FirstOrDefault();
        var pinEfetivo = !string.IsNullOrWhiteSpace(headerToken)
            ? headerToken
            : !string.IsNullOrWhiteSpace(pin) ? pin : token;

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        var (valido, bloqueado) = await _service.ValidarTokenAsync(pinEfetivo, ip);

        if (bloqueado)
            return StatusCode(StatusCodes.Status429TooManyRequests,
                new { Mensagem = "Muitas tentativas incorretas. Aguarde 5 minutos para tentar novamente." });

        if (!valido)
            return Unauthorized(new { Mensagem = "PIN de acesso da TV inválido." });

        var estado = await _service.ObterEstadoAsync();
        return Ok(estado);
    }
}
