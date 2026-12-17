using Kort.Api.Extensions;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BannerController : ControllerBase
{
    private readonly IBannerService _service;

    public BannerController(IBannerService service)
    {
        _service = service;
    }

    [HttpGet("publicos")]
    public async Task<ActionResult<IEnumerable<BannerOutput>>> ObterPublicosAsync()
    {
        var banners = await _service.ObterPublicosAsync();
        return Ok(banners);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BannerOutput>>> ObterTodosAsync()
    {
        var banners = await _service.ObterTodosAsync();
        return Ok(banners);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpGet("{id}")]
    public async Task<ActionResult<BannerOutput>> ObterPorIdAsync(int id)
    {
        var banner = await _service.ObterPorIdAsync(id);
        if (banner == null)
            return NotFound(new { Mensagem = "Banner não encontrado." });

        return Ok(banner);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPost]
    public async Task<ActionResult> AdicionarAsync([FromBody] BannerInput input)
    {
        var idGerado = await _service.AdicionarAsync(input);
        return CreatedAtAction(nameof(ObterPorIdAsync), new { id = idGerado }, new { Id = idGerado, Mensagem = "Banner criado com sucesso." });
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPut("{id}")]
    public async Task<ActionResult> AtualizarAsync(int id, [FromBody] BannerInput input)
    {
        var atualizado = await _service.AtualizarAsync(id, input);
        if (!atualizado)
            return NotFound(new { Mensagem = "Banner não encontrado." });

        return Ok(new { Mensagem = "Banner atualizado com sucesso." });
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpDelete("{id}")]
    public async Task<ActionResult> ExcluirAsync(int id)
    {
        var excluido = await _service.ExcluirAsync(id);
        if (!excluido)
            return NotFound(new { Mensagem = "Banner não encontrado." });

        return Ok(new { Mensagem = "Banner excluído com sucesso." });
    }
}
