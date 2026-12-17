using System.Security.Claims;
using Kort.Api.Extensions;
using Kort.Core.Input;
using Kort.Core.Integrations.WebPush;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kort.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = ServiceCollectionExtensions.PoliticaBarbeiro)]
public class PushController : ControllerBase
{
    private readonly IWebPushService _service;

    public PushController(IWebPushService service)
    {
        _service = service;
    }

    [HttpGet("chave-publica")]
    public ActionResult ObterChavePublica()
    {
        return Ok(new
        {
            configurado = _service.EstaConfigurado(),
            publicKey = _service.ObterChavePublica()
        });
    }

    [HttpPost("inscrever")]
    public async Task<ActionResult> InscreverAsync([FromBody] PushSubscriptionInput input)
    {
        var idTexto = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idTexto, out var usuarioId))
            return Unauthorized(new { Mensagem = "Usuário não autenticado." });

        await _service.RegistrarAssinaturaAsync(usuarioId, input);
        return Ok(new { Mensagem = "Notificações Web Push ativadas neste dispositivo." });
    }

    [HttpPost("remover")]
    public async Task<ActionResult> RemoverAsync([FromBody] RemoverPushSubscriptionInput input)
    {
        var idTexto = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idTexto, out var usuarioId))
            return Unauthorized(new { Mensagem = "Usuário não autenticado." });

        await _service.RemoverAssinaturaAsync(usuarioId, input.Endpoint);
        return Ok(new { Mensagem = "Notificações Web Push desativadas neste dispositivo." });
    }
}
