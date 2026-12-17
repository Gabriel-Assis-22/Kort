using Kort.Api.Extensions;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Authorization;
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

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpGet]
    public async Task<ActionResult<ConfiguracaoAdminOutput>> ObterAdminAsync()
    {
        var configuracao = await _service.ObterAdminAsync();
        if (configuracao == null)
            return NotFound(new { Mensagem = "Configuração da barbearia não encontrada." });

        return Ok(configuracao);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPut]
    public async Task<ActionResult<ConfiguracaoAdminOutput>> AtualizarAsync([FromBody] ConfiguracaoInput input)
    {
        var atualizada = await _service.AtualizarAsync(input);
        return Ok(atualizada);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPost("tv-token/rotacionar")]
    public async Task<ActionResult> RotacionarTvTokenAsync()
    {
        var novoToken = await _service.RotacionarTvTokenAsync();
        return Ok(new { TvTokenAcesso = novoToken, Mensagem = "Token de pareamento da TV atualizado com sucesso." });
    }
}
