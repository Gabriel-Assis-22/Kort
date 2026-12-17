using System.Net;
using System.Text.Json;
using Kort.Core.Exceptions;
using Kort.Core.Input;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using WebPush;

namespace Kort.Core.Integrations.WebPush;

public interface IWebPushService
{
    bool EstaConfigurado();
    string? ObterChavePublica();
    Task RegistrarAssinaturaAsync(int usuarioId, PushSubscriptionInput input);
    Task RemoverAssinaturaAsync(int usuarioId, string endpoint);
    Task EnviarParaBarbeiroAsync(EventoNotificacaoOutput evento, CancellationToken cancellationToken = default);
}

public class WebPushService : IWebPushService
{
    private const int MaximoDispositivosPorUsuario = 10;

    private readonly IUsuarioRepository _usuarioRepository;
    private readonly IConfiguration _configuration;
    private readonly ILogger<WebPushService> _logger;

    public WebPushService(
        IUsuarioRepository usuarioRepository,
        IConfiguration configuration,
        ILogger<WebPushService> logger)
    {
        _usuarioRepository = usuarioRepository;
        _configuration = configuration;
        _logger = logger;
    }

    public bool EstaConfigurado()
    {
        return !string.IsNullOrWhiteSpace(_configuration["WebPush:PublicKey"])
            && !string.IsNullOrWhiteSpace(_configuration["WebPush:PrivateKey"]);
    }

    public string? ObterChavePublica()
    {
        var chave = _configuration["WebPush:PublicKey"]?.Trim();
        return string.IsNullOrEmpty(chave) ? null : chave;
    }

    public async Task RegistrarAssinaturaAsync(int usuarioId, PushSubscriptionInput input)
    {
        var usuario = await _usuarioRepository.ObterPorIdAsync(usuarioId)
            ?? throw new NaoEncontradoException("Usuário não encontrado.");

        var lista = DesserializarAssinaturas(usuario.PushSubscriptionJson);
        var endpointLimpo = input.Endpoint.Trim();

        lista.RemoveAll(s => string.Equals(s.Endpoint, endpointLimpo, StringComparison.Ordinal));
        lista.Add(new PushSubscriptionInput
        {
            Endpoint = endpointLimpo,
            P256dh = input.P256dh.Trim(),
            Auth = input.Auth.Trim()
        });

        if (lista.Count > MaximoDispositivosPorUsuario)
            lista = lista.Skip(lista.Count - MaximoDispositivosPorUsuario).ToList();

        usuario.PushSubscriptionJson = JsonSerializer.Serialize(lista);
        await _usuarioRepository.AtualizarAsync(usuario);
    }

    public async Task RemoverAssinaturaAsync(int usuarioId, string endpoint)
    {
        var usuario = await _usuarioRepository.ObterPorIdAsync(usuarioId);
        if (usuario == null)
            return;

        var lista = DesserializarAssinaturas(usuario.PushSubscriptionJson);
        var removidos = lista.RemoveAll(s => string.Equals(s.Endpoint, endpoint.Trim(), StringComparison.Ordinal));
        if (removidos == 0)
            return;

        usuario.PushSubscriptionJson = lista.Count > 0 ? JsonSerializer.Serialize(lista) : null;
        await _usuarioRepository.AtualizarAsync(usuario);
    }

    public async Task EnviarParaBarbeiroAsync(EventoNotificacaoOutput evento, CancellationToken cancellationToken = default)
    {
        if (!EstaConfigurado())
        {
            _logger.LogDebug("Web Push ignorado: chaves VAPID não configuradas.");
            return;
        }

        var subject = _configuration["WebPush:Subject"] ?? "mailto:admin@kort.local";
        var publicKey = _configuration["WebPush:PublicKey"]!.Trim();
        var privateKey = _configuration["WebPush:PrivateKey"]!.Trim();
        var vapid = new VapidDetails(subject, publicKey, privateKey);

        var payload = JsonSerializer.Serialize(new
        {
            tipo = evento.Tipo,
            titulo = evento.Titulo,
            mensagem = evento.Mensagem,
            url = evento.UrlDestino ?? "/admin/agenda",
            agendamentoId = evento.AgendamentoId,
            tag = $"{evento.Tipo}-{evento.AgendamentoId ?? 0}"
        });

        var barbeiros = await _usuarioRepository.ObterBarbeirosAsync();
        using var client = new WebPushClient();

        foreach (var barbeiro in barbeiros)
        {
            var assinaturas = DesserializarAssinaturas(barbeiro.PushSubscriptionJson);
            if (assinaturas.Count == 0)
                continue;

            var invalidas = new List<string>();

            foreach (var item in assinaturas)
            {
                try
                {
                    var sub = new PushSubscription(item.Endpoint, item.P256dh, item.Auth);
                    await client.SendNotificationAsync(sub, payload, vapid, cancellationToken);
                }
                catch (WebPushException ex) when (ex.StatusCode is HttpStatusCode.Gone or HttpStatusCode.NotFound)
                {
                    invalidas.Add(item.Endpoint);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Falha ao enviar Web Push para um dispositivo do barbeiro.");
                }
            }

            if (invalidas.Count > 0)
            {
                assinaturas.RemoveAll(s => invalidas.Contains(s.Endpoint));
                barbeiro.PushSubscriptionJson = assinaturas.Count > 0 ? JsonSerializer.Serialize(assinaturas) : null;
                await _usuarioRepository.AtualizarAsync(barbeiro);
            }
        }
    }

    private static List<PushSubscriptionInput> DesserializarAssinaturas(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return new List<PushSubscriptionInput>();

        try
        {
            return JsonSerializer.Deserialize<List<PushSubscriptionInput>>(json) ?? new List<PushSubscriptionInput>();
        }
        catch
        {
            return new List<PushSubscriptionInput>();
        }
    }
}
