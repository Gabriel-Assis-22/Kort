using Kort.Api.Extensions;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServicoController : ControllerBase
{
    private readonly IServicoService _service;

    public ServicoController(IServicoService service)
    {
        _service = service;
    }

    [HttpGet("publicos")]
    public async Task<ActionResult<IEnumerable<ServicoOutput>>> ObterPublicosAsync()
    {
        var servicos = await _service.ObterPublicosAsync();
        return Ok(servicos);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ServicoOutput>>> ObterTodosAsync()
    {
        var servicos = await _service.ObterTodosAsync();
        return Ok(servicos);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpGet("{id}")]
    public async Task<ActionResult<ServicoOutput>> ObterPorIdAsync(int id)
    {
        var servico = await _service.ObterPorIdAsync(id);
        if (servico == null)
            return NotFound(new { Mensagem = "Serviço não encontrado." });

        return Ok(servico);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPost]
    public async Task<ActionResult> AdicionarAsync([FromBody] ServicoInput input)
    {
        var idGerado = await _service.AdicionarAsync(input);
        return CreatedAtAction(nameof(ObterPorIdAsync), new { id = idGerado }, new { Id = idGerado, Mensagem = "Serviço criado com sucesso." });
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPut("{id}")]
    public async Task<ActionResult> AtualizarAsync(int id, [FromBody] ServicoInput input)
    {
        var atualizado = await _service.AtualizarAsync(id, input);
        if (!atualizado)
            return NotFound(new { Mensagem = "Serviço não encontrado." });

        return Ok(new { Mensagem = "Serviço atualizado com sucesso." });
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpDelete("{id}")]
    public async Task<ActionResult<ResultadoExclusaoServicoOutput>> ExcluirAsync(int id)
    {
        var resultado = await _service.ExcluirAsync(id);
        if (!resultado.Encontrado)
            return NotFound(new { Mensagem = resultado.Mensagem });

        return Ok(resultado);
    }
}
