using Kort.Api.Extensions;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
public class BloqueioController : ControllerBase
{
    private readonly IBloqueioHorarioService _service;

    public BloqueioController(IBloqueioHorarioService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<BloqueioHorarioOutput>>> ObterTodosAsync(
        [FromQuery] DateTime? inicio,
        [FromQuery] DateTime? fim,
        [FromQuery] bool apenasFuturos = false)
    {
        var bloqueios = await _service.ObterTodosAsync(inicio, fim, apenasFuturos);
        return Ok(bloqueios);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BloqueioHorarioOutput>> ObterPorIdAsync(int id)
    {
        var bloqueio = await _service.ObterPorIdAsync(id);
        if (bloqueio == null)
            return NotFound(new { Mensagem = "Bloqueio de horário não encontrado." });

        return Ok(bloqueio);
    }

    [HttpPost]
    public async Task<ActionResult> AdicionarAsync([FromBody] BloqueioHorarioInput input)
    {
        var idGerado = await _service.AdicionarAsync(input);
        return CreatedAtAction(nameof(ObterPorIdAsync), new { id = idGerado }, new { Id = idGerado, Mensagem = "Bloqueio criado com sucesso." });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> AtualizarAsync(int id, [FromBody] BloqueioHorarioInput input)
    {
        var atualizado = await _service.AtualizarAsync(id, input);
        if (!atualizado)
            return NotFound(new { Mensagem = "Bloqueio de horário não encontrado." });

        return Ok(new { Mensagem = "Bloqueio atualizado com sucesso." });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> ExcluirAsync(int id)
    {
        var excluido = await _service.ExcluirAsync(id);
        if (!excluido)
            return NotFound(new { Mensagem = "Bloqueio de horário não encontrado." });

        return Ok(new { Mensagem = "Bloqueio excluído com sucesso." });
    }
}
