using Kort.Api.Extensions;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ExpedienteController : ControllerBase
{
    private readonly IExpedienteService _service;

    public ExpedienteController(IExpedienteService service)
    {
        _service = service;
    }

    [HttpGet("publico")]
    public async Task<ActionResult<IEnumerable<ExpedienteDiaOutput>>> ObterPublicoAsync()
    {
        var dias = await _service.ObterTodosAsync();
        return Ok(dias);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ExpedienteDiaOutput>>> ObterTodosAsync()
    {
        var dias = await _service.ObterTodosAsync();
        return Ok(dias);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPut]
    public async Task<ActionResult<IEnumerable<ExpedienteDiaOutput>>> AtualizarAsync([FromBody] AtualizarExpedienteInput input)
    {
        var dias = await _service.AtualizarAsync(input);
        return Ok(dias);
    }
}
