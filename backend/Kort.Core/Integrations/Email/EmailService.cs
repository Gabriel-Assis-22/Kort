using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Mail;
using Kort.Core.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Kort.Core.Integrations.Email;

public class EmailService : IEmailService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly IConfiguracaoRepository _configuracaoRepository;
    private readonly ILogger<EmailService> _logger;

    public EmailService(
        HttpClient httpClient,
        IConfiguration configuration,
        IConfiguracaoRepository configuracaoRepository,
        ILogger<EmailService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _configuracaoRepository = configuracaoRepository;
        _logger = logger;
    }

    public async Task EnviarAsync(
        string destinatario,
        string assunto,
        string corpoHtml,
        CancellationToken cancellationToken = default)
    {
        var provider = (_configuration["Email:Provider"] ?? "Console").Trim();

        if (provider.Equals("Resend", StringComparison.OrdinalIgnoreCase))
        {
            await EnviarViaResendAsync(destinatario, assunto, corpoHtml, cancellationToken);
            return;
        }

        if (provider.Equals("Smtp", StringComparison.OrdinalIgnoreCase))
        {
            await EnviarViaSmtpAsync(destinatario, assunto, corpoHtml, cancellationToken);
            return;
        }

        _logger.LogInformation(
            "[Email:Console] Para: {Destinatario} | Assunto: {Assunto} | Conteúdo: {Corpo}",
            destinatario,
            assunto,
            corpoHtml);
    }

    public async Task EnviarVerificacaoEmailAsync(
        string destinatario,
        string nome,
        string linkConfirmacao,
        CancellationToken cancellationToken = default)
    {
        var (nomeBarbearia, corPrimaria, corSecundaria) = await ObterIdentidadeAsync();
        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var barbeariaSegura = WebUtility.HtmlEncode(nomeBarbearia);
        var linkSeguro = WebUtility.HtmlEncode(linkConfirmacao);

        var html = $"""
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #111827;">
              <div style="background: {corPrimaria}; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
                <h1 style="margin: 0; font-size: 20px;">{barbeariaSegura}</h1>
              </div>
              <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px; background: #ffffff;">
                <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>!</p>
                <p>Confirme seu e-mail para liberar o agendamento de horários na <strong>{barbeariaSegura}</strong>.</p>
                <p style="margin: 24px 0;">
                  <a href="{linkSeguro}" style="display: inline-block; background: {corSecundaria}; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600;">
                    Confirmar meu e-mail
                  </a>
                </p>
                <p style="font-size: 13px; color: #6b7280;">Se o botão não funcionar, copie e cole este link no navegador:<br />{linkSeguro}</p>
                <p style="font-size: 12px; color: #9ca3af; margin-bottom: 0;">Este link expira em 24 horas.</p>
              </div>
            </div>
            """;

        await EnviarAsync(destinatario, $"Confirme seu e-mail — {nomeBarbearia}", html, cancellationToken);
    }

    public async Task EnviarRecuperacaoSenhaAsync(
        string destinatario,
        string nome,
        string linkRedefinicao,
        CancellationToken cancellationToken = default)
    {
        var (nomeBarbearia, corPrimaria, corSecundaria) = await ObterIdentidadeAsync();
        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var barbeariaSegura = WebUtility.HtmlEncode(nomeBarbearia);
        var linkSeguro = WebUtility.HtmlEncode(linkRedefinicao);

        var html = $"""
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #111827;">
              <div style="background: {corPrimaria}; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
                <h1 style="margin: 0; font-size: 20px;">{barbeariaSegura}</h1>
              </div>
              <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px; background: #ffffff;">
                <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>!</p>
                <p>Recebemos um pedido para redefinir a senha da sua conta na <strong>{barbeariaSegura}</strong>.</p>
                <p style="margin: 24px 0;">
                  <a href="{linkSeguro}" style="display: inline-block; background: {corSecundaria}; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600;">
                    Redefinir minha senha
                  </a>
                </p>
                <p style="font-size: 13px; color: #6b7280;">Se o botão não funcionar, copie e cole este link no navegador:<br />{linkSeguro}</p>
                <p style="font-size: 12px; color: #9ca3af; margin-bottom: 0;">Este link expira em 30 minutos. Caso não tenha solicitado, ignore este e-mail.</p>
              </div>
            </div>
            """;

        await EnviarAsync(destinatario, $"Redefinição de senha — {nomeBarbearia}", html, cancellationToken);
    }

    private async Task EnviarViaResendAsync(
        string destinatario,
        string assunto,
        string corpoHtml,
        CancellationToken cancellationToken)
    {
        var apiKey = _configuration["Email:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
            throw new InvalidOperationException("Email__ApiKey não configurada para o provedor Resend.");

        var remetenteEmail = _configuration["Email:RemetenteEmail"] ?? "no-reply@kort.local";
        var remetenteNome = _configuration["Email:RemetenteNome"] ?? "Kort Barbearia";

        using var requisicao = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails");
        requisicao.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        requisicao.Content = JsonContent.Create(new
        {
            from = $"{remetenteNome} <{remetenteEmail}>",
            to = new[] { destinatario },
            subject = assunto,
            html = corpoHtml
        });

        using var resposta = await _httpClient.SendAsync(requisicao, cancellationToken);
        if (!resposta.IsSuccessStatusCode)
        {
            var detalhe = await resposta.Content.ReadAsStringAsync(cancellationToken);
            _logger.LogError(
                "Falha ao enviar e-mail via Resend ({StatusCode}): {Detalhe}",
                (int)resposta.StatusCode,
                detalhe);
            throw new InvalidOperationException("Não foi possível enviar o e-mail no momento.");
        }
    }

    private async Task EnviarViaSmtpAsync(
        string destinatario,
        string assunto,
        string corpoHtml,
        CancellationToken cancellationToken)
    {
        var host = _configuration["Email:SmtpHost"] ?? "localhost";
        var porta = int.TryParse(_configuration["Email:SmtpPort"], out var p) ? p : 1025;
        var usuario = _configuration["Email:SmtpUser"];
        var senha = _configuration["Email:SmtpPass"];
        var usarSsl = bool.TryParse(_configuration["Email:SmtpUsarSsl"], out var ssl) && ssl;
        var remetenteEmail = _configuration["Email:RemetenteEmail"] ?? "no-reply@kort.local";
        var remetenteNome = _configuration["Email:RemetenteNome"] ?? "Kort Barbearia";

        using var mensagem = new MailMessage
        {
            From = new MailAddress(remetenteEmail, remetenteNome),
            Subject = assunto,
            Body = corpoHtml,
            IsBodyHtml = true
        };
        mensagem.To.Add(destinatario);

        using var client = new SmtpClient(host, porta)
        {
            EnableSsl = usarSsl
        };

        if (!string.IsNullOrWhiteSpace(usuario))
            client.Credentials = new NetworkCredential(usuario, senha);

        await client.SendMailAsync(mensagem, cancellationToken);
    }

    private async Task<(string Nome, string CorPrimaria, string CorSecundaria)> ObterIdentidadeAsync()
    {
        var config = await _configuracaoRepository.ObterAsync();
        return (
            string.IsNullOrWhiteSpace(config?.Nome) ? "Kort Barbearia" : config.Nome,
            string.IsNullOrWhiteSpace(config?.CorPrimaria) ? "#111827" : config.CorPrimaria,
            string.IsNullOrWhiteSpace(config?.CorSecundaria) ? "#D97706" : config.CorSecundaria
        );
    }
}
