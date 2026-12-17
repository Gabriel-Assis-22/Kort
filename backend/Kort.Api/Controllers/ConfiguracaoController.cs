using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ConfiguracaoController : ControllerBase
{
    private readonly IConfiguracaoService _service;

    public ConfiguracaoController(IConfiguracaoService service)
    {
        _service = service;
    }

    [HttpGet("publica")]
    public async Task<ActionResult<ConfiguracaoPublicaOutput>> ObterPublicaAsync()
    {
        var configuracao = await _service.ObterPublicaAsync();
        if (configuracao == null)
            return NotFound(new { Mensagem = "Configuração da barbearia não encontrada." });

        return Ok(configuracao);
    }
}
