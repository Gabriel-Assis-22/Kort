using System.Net.Http.Headers;
using System.Net.Http.Json;
using Kort.Core.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Kort.Core.Integrations.WhatsApp;

/// <summary>
/// Interface desacoplada para disparos via WhatsApp (Meta Cloud API) e futura integração
/// com Chatbot de atendimento reaproveitando IAgendamentoService.
/// </summary>
public interface IWhatsAppService
{
    Task<bool> EnviarTemplateAsync(
        string telefone,
        string nomeTemplate,
        IEnumerable<string> parametrosCorpo,
        CancellationToken cancellationToken = default);

    Task EnviarLembretePreAtendimentoAsync(
        string telefone,
        string nomeCliente,
        string dataHoraFormatada,
        string servicosResumo,
        CancellationToken cancellationToken = default);

    Task EnviarOfertaEncaixeAsync(
        string telefone,
        string nomeCliente,
        string horarioAtualFormatado,
        string novoHorarioFormatado,
        string linkResposta,
        CancellationToken cancellationToken = default);
}

public class MetaWhatsAppService : IWhatsAppService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguracaoRepository _configuracaoRepository;
    private readonly IConfiguration _configuration;
    private readonly ILogger<MetaWhatsAppService> _logger;

    public MetaWhatsAppService(
        HttpClient httpClient,
        IConfiguracaoRepository configuracaoRepository,
        IConfiguration configuration,
        ILogger<MetaWhatsAppService> logger)
    {
        _httpClient = httpClient;
        _configuracaoRepository = configuracaoRepository;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<bool> EnviarTemplateAsync(
        string telefone,
        string nomeTemplate,
        IEnumerable<string> parametrosCorpo,
        CancellationToken cancellationToken = default)
    {
        var config = await _configuracaoRepository.ObterAsync();
        if (config == null || !config.WhatsAppAtivo)
            return false;

        var phoneNumberId = _configuration["WhatsApp:PhoneNumberId"]?.Trim();
        var accessToken = _configuration["WhatsApp:AccessToken"]?.Trim();
        if (string.IsNullOrEmpty(phoneNumberId) || string.IsNullOrEmpty(accessToken))
        {
            _logger.LogWarning("WhatsAppAtivo está ligado, mas WhatsApp__PhoneNumberId ou WhatsApp__AccessToken não estão configurados.");
            return false;
        }

        var numeroNormalizado = NormalizarTelefoneBr(telefone);
        if (string.IsNullOrEmpty(numeroNormalizado))
            return false;

        var versao = _configuration["WhatsApp:ApiVersion"]?.Trim();
        if (string.IsNullOrEmpty(versao)) versao = "v21.0";

        var url = $"https://graph.facebook.com/{versao}/{phoneNumberId}/messages";
        var parametros = parametrosCorpo
            .Select(p => new { type = "text", text = p })
            .ToArray();

        var payload = new
        {
            messaging_product = "whatsapp",
            to = numeroNormalizado,
            type = "template",
            template = new
            {
                name = nomeTemplate,
                language = new { code = "pt_BR" },
                components = parametros.Length > 0
                    ? new object[] { new { type = "body", parameters = parametros } }
                    : Array.Empty<object>()
            }
        };

        try
        {
            using var req = new HttpRequestMessage(HttpMethod.Post, url);
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            req.Content = JsonContent.Create(payload);

            using var resp = await _httpClient.SendAsync(req, cancellationToken);
            if (!resp.IsSuccessStatusCode)
            {
                var detalhe = await resp.Content.ReadAsStringAsync(cancellationToken);
                _logger.LogWarning(
                    "Falha no envio WhatsApp Cloud API ({StatusCode}) template {Template}: {Detalhe}",
                    (int)resp.StatusCode,
                    nomeTemplate,
                    detalhe);
                return false;
            }

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Erro de rede ao enviar mensagem WhatsApp template {Template}.", nomeTemplate);
            return false;
        }
    }

    public Task EnviarLembretePreAtendimentoAsync(
        string telefone,
        string nomeCliente,
        string dataHoraFormatada,
        string servicosResumo,
        CancellationToken cancellationToken = default)
    {
        var template = _configuration["WhatsApp:TemplateLembrete"]?.Trim();
        if (string.IsNullOrEmpty(template)) template = "kort_lembrete_agendamento";

        return EnviarTemplateAsync(
            telefone,
            template,
            [nomeCliente, dataHoraFormatada, servicosResumo],
            cancellationToken);
    }

    public Task EnviarOfertaEncaixeAsync(
        string telefone,
        string nomeCliente,
        string horarioAtualFormatado,
        string novoHorarioFormatado,
        string linkResposta,
        CancellationToken cancellationToken = default)
    {
        var template = _configuration["WhatsApp:TemplateEncaixe"]?.Trim();
        if (string.IsNullOrEmpty(template)) template = "kort_oferta_encaixe";

        return EnviarTemplateAsync(
            telefone,
            template,
            [nomeCliente, horarioAtualFormatado, novoHorarioFormatado, linkResposta],
            cancellationToken);
    }

    private static string NormalizarTelefoneBr(string? telefone)
    {
        if (string.IsNullOrWhiteSpace(telefone))
            return string.Empty;

        var digitos = new string(telefone.Where(char.IsDigit).ToArray());
        if (digitos.Length is 10 or 11)
            return $"55{digitos}";

        return digitos.Length >= 12 ? digitos : string.Empty;
    }
}
