using Kort.Api.Extensions;
using Kort.Core.Enums;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
public class FinanceiroController : ControllerBase
{
    private readonly IFinanceiroService _service;

    public FinanceiroController(IFinanceiroService service)
    {
        _service = service;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardFinanceiroOutput>> ObterDashboardAsync(
        [FromQuery] string? periodo = "mensal",
        [FromQuery] DateOnly? dataInicio = null,
        [FromQuery] DateOnly? dataFim = null)
    {
        var dashboard = await _service.ObterDashboardAsync(periodo, dataInicio, dataFim);
        return Ok(dashboard);
    }

    [HttpGet("lancamentos")]
    public async Task<ActionResult<IEnumerable<LancamentoFinanceiroOutput>>> ObterLancamentosAsync(
        [FromQuery] DateOnly? dataInicio = null,
        [FromQuery] DateOnly? dataFim = null,
        [FromQuery] StatusPagamento? status = null,
        [FromQuery] bool incluirCanceladosSemTaxa = false)
    {
        var itens = await _service.ObterLancamentosAsync(dataInicio, dataFim, status, incluirCanceladosSemTaxa);
        return Ok(itens);
    }

    [HttpGet("fiado")]
    public async Task<ActionResult<FiadoResumoOutput>> ObterFiadosAsync()
    {
        var resumo = await _service.ObterFiadosAsync();
        return Ok(resumo);
    }

    [HttpPost("fechar/{agendamentoId}")]
    public async Task<ActionResult<LancamentoFinanceiroOutput>> FecharAtendimentoAsync(
        int agendamentoId,
        [FromBody] FecharAtendimentoInput input)
    {
        var atualizado = await _service.FecharAtendimentoAsync(agendamentoId, input);
        return Ok(atualizado);
    }

    [HttpPost("fiado/{lancamentoId}/baixar")]
    public async Task<ActionResult<LancamentoFinanceiroOutput>> BaixarFiadoAsync(
        int lancamentoId,
        [FromBody] BaixarFiadoInput input)
    {
        var atualizado = await _service.BaixarFiadoAsync(lancamentoId, input);
        return Ok(atualizado);
    }
}
