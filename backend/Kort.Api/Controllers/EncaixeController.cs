using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EncaixeController : ControllerBase
{
    private readonly IOfertaEncaixeService _service;

    public EncaixeController(IOfertaEncaixeService service)
    {
        _service = service;
    }

    [HttpGet("{token}")]
    public async Task<ActionResult<OfertaEncaixePublicaOutput>> ObterPorTokenAsync(string token)
    {
        var oferta = await _service.ObterPorTokenAsync(token);
        if (oferta == null)
            return NotFound(new { Mensagem = "Proposta de encaixe não encontrada." });

        return Ok(oferta);
    }

    [HttpPost("{token}/aceitar")]
    public async Task<ActionResult<ResultadoRespostaEncaixeOutput>> AceitarAsync(
        string token,
        CancellationToken cancellationToken)
    {
        var resultado = await _service.AceitarAsync(token, cancellationToken);
        return Ok(resultado);
    }

    [HttpPost("{token}/recusar")]
    public async Task<ActionResult<ResultadoRespostaEncaixeOutput>> RecusarAsync(string token)
    {
        var resultado = await _service.RecusarAsync(token);
        return Ok(resultado);
    }
}
