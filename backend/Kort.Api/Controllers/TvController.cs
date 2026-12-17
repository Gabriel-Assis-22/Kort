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
    public async Task<ActionResult<TvEstadoOutput>> ObterEstadoAsync([FromQuery] string? token)
    {
        var headerToken = Request.Headers["X-Tv-Token"].FirstOrDefault();
        var tokenEfetivo = !string.IsNullOrWhiteSpace(headerToken) ? headerToken : token;

        if (!await _service.ValidarTokenAsync(tokenEfetivo))
            return Unauthorized(new { Mensagem = "Token de pareamento da TV inválido." });

        var estado = await _service.ObterEstadoAsync();
        return Ok(estado);
    }
}
