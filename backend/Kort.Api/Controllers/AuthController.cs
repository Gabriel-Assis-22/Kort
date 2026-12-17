using System.Security.Claims;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _service;

    public AuthController(IAuthService service)
    {
        _service = service;
    }

    [HttpPost("cadastro")]
    public async Task<ActionResult<AuthOutput>> CadastrarClienteAsync([FromBody] CadastroClienteInput input)
    {
        var resultado = await _service.CadastrarClienteAsync(input);
        return StatusCode(StatusCodes.Status201Created, resultado);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthOutput>> LoginAsync([FromBody] LoginInput input)
    {
        var resultado = await _service.LoginAsync(input);
        return Ok(resultado);
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<AuthOutput>> RenovarTokenAsync([FromBody] RefreshTokenInput input)
    {
        var resultado = await _service.RenovarTokenAsync(input);
        return Ok(resultado);
    }

    [HttpPost("logout")]
    public async Task<ActionResult> LogoutAsync([FromBody] RefreshTokenInput input)
    {
        await _service.LogoutAsync(input);
        return Ok(new { Mensagem = "Sessão encerrada com sucesso." });
    }

    [HttpPost("verificar-email")]
    public async Task<ActionResult> VerificarEmailAsync([FromBody] VerificarEmailInput input)
    {
        await _service.VerificarEmailAsync(input);
        return Ok(new { Mensagem = "E-mail verificado com sucesso! Agora você já pode agendar horários." });
    }

    [HttpPost("reenviar-verificacao")]
    public async Task<ActionResult> ReenviarVerificacaoAsync([FromBody] ReenviarVerificacaoInput input)
    {
        await _service.ReenviarVerificacaoAsync(input);
        return Ok(new { Mensagem = "Se o e-mail estiver cadastrado e pendente de confirmação, enviaremos um novo link." });
    }

    [HttpPost("esqueci-senha")]
    public async Task<ActionResult> SolicitarRecuperacaoSenhaAsync([FromBody] EsqueciSenhaInput input)
    {
        await _service.SolicitarRecuperacaoSenhaAsync(input);
        return Ok(new { Mensagem = "Se o e-mail estiver cadastrado, enviaremos um link para redefinir sua senha." });
    }

    [HttpPost("redefinir-senha")]
    public async Task<ActionResult> RedefinirSenhaAsync([FromBody] RedefinirSenhaInput input)
    {
        await _service.RedefinirSenhaAsync(input);
        return Ok(new { Mensagem = "Senha redefinida com sucesso! Faça login com a nova senha." });
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UsuarioOutput>> ObterUsuarioAtualAsync()
    {
        var idTexto = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idTexto, out var usuarioId))
            return Unauthorized(new { Mensagem = "Usuário não autenticado." });

        var usuario = await _service.ObterUsuarioAtualAsync(usuarioId);
        if (usuario == null)
            return NotFound(new { Mensagem = "Usuário não encontrado." });

        return Ok(usuario);
    }
}
