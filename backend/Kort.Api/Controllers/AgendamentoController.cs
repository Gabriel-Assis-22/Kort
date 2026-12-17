using System.Security.Claims;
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
public class AgendamentoController : ControllerBase
{
    private readonly IAgendamentoService _service;

    public AgendamentoController(IAgendamentoService service)
    {
        _service = service;
    }

    [HttpGet("disponibilidade")]
    public async Task<ActionResult<DisponibilidadeOutput>> ObterDisponibilidadeAsync(
        [FromQuery] DateOnly data,
        [FromQuery] List<int> servicoIds)
    {
        var disponibilidade = await _service.ObterHorariosDisponiveisAsync(data, servicoIds);
        return Ok(disponibilidade);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaClienteVerificado)]
    [HttpPost]
    public async Task<ActionResult<AgendamentoOutput>> CriarAsync(
        [FromBody] CriarAgendamentoInput input,
        CancellationToken cancellationToken)
    {
        var clienteId = ObterUsuarioId();
        var criado = await _service.CriarAsync(clienteId, input, cancellationToken);
        return CreatedAtAction(nameof(ObterPorIdAsync), new { id = criado.Id }, criado);
    }

    [Authorize]
    [HttpGet("{id}")]
    public async Task<ActionResult<AgendamentoOutput>> ObterPorIdAsync(int id)
    {
        var usuarioId = ObterUsuarioId();
        var ehBarbeiro = User.IsInRole(nameof(PerfilUsuario.Barbeiro));
        var agendamento = await _service.ObterPorIdAsync(id, usuarioId, ehBarbeiro);

        if (agendamento == null)
            return NotFound(new { Mensagem = "Agendamento não encontrado." });

        return Ok(agendamento);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaCliente)]
    [HttpGet("meus")]
    public async Task<ActionResult<IEnumerable<AgendamentoOutput>>> ObterMeusAsync()
    {
        var itens = await _service.ObterMeusAsync(ObterUsuarioId());
        return Ok(itens);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AgendamentoOutput>>> ObterTodosAsync(
        [FromQuery] DateOnly? dataInicio,
        [FromQuery] DateOnly? dataFim,
        [FromQuery] StatusAgendamento? status)
    {
        var itens = await _service.ObterTodosAsync(dataInicio, dataFim, status);
        return Ok(itens);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPost("{id}/confirmar-taxa")]
    public async Task<ActionResult<AgendamentoOutput>> ConfirmarTaxaAsync(int id, CancellationToken cancellationToken)
    {
        var atualizado = await _service.ConfirmarTaxaAsync(id, cancellationToken);
        return Ok(atualizado);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPost("{id}/recusar-taxa")]
    public async Task<ActionResult<AgendamentoOutput>> RecusarTaxaAsync(int id, CancellationToken cancellationToken)
    {
        var atualizado = await _service.RecusarTaxaAsync(id, cancellationToken);
        return Ok(atualizado);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
    [HttpPatch("{id}/status")]
    public async Task<ActionResult<AgendamentoOutput>> AtualizarStatusAsync(
        int id,
        [FromBody] AtualizarStatusAgendamentoInput input,
        CancellationToken cancellationToken)
    {
        var atualizado = await _service.AtualizarStatusAsync(id, input.Status, cancellationToken);
        return Ok(atualizado);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaCliente)]
    [HttpPost("{id}/cancelar")]
    public async Task<ActionResult<ResultadoCancelamentoOutput>> CancelarAsync(int id, CancellationToken cancellationToken)
    {
        var resultado = await _service.CancelarPeloClienteAsync(id, ObterUsuarioId(), cancellationToken);
        return Ok(resultado);
    }

    [Authorize(Policy = ServiceCollectionExtensions.PoliticaCliente)]
    [HttpPatch("{id}/observacao")]
    public async Task<ActionResult<AgendamentoOutput>> AtualizarObservacaoAsync(
        int id,
        [FromBody] AtualizarObservacaoInput input)
    {
        var atualizado = await _service.AtualizarObservacaoAsync(id, ObterUsuarioId(), input.ObservacaoCliente);
        return Ok(atualizado);
    }

    private int ObterUsuarioId()
    {
        var idTexto = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(idTexto, out var id) ? id : 0;
    }
}
