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

        if (provider.Equals("Brevo", StringComparison.OrdinalIgnoreCase))
        {
            await EnviarViaBrevoAsync(destinatario, assunto, corpoHtml, cancellationToken);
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
        var id = await ObterIdentidadeAsync();
        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var linkSeguro = WebUtility.HtmlEncode(linkConfirmacao);
        var barbearia = WebUtility.HtmlEncode(id.Nome);

        var corpo = $"""
            <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>!</p>
            <p>Confirme seu e-mail para liberar o agendamento de horários na <strong>{barbearia}</strong>.</p>
            {Botao(linkSeguro, "Confirmar meu e-mail", id.CorDestaque)}
            <p style="font-size: 13px; color: #6b7280;">Se o botão não funcionar, copie e cole este link:<br />{linkSeguro}</p>
            <p style="font-size: 12px; color: #9ca3af; margin-bottom: 0;">Este link expira em 24 horas.</p>
            """;

        await EnviarAsync(destinatario, $"Confirme seu e-mail — {id.Nome}", EnvolverLayout(id.Nome, id.CorBase, corpo), cancellationToken);
    }

    public async Task EnviarRecuperacaoSenhaAsync(
        string destinatario,
        string nome,
        string linkRedefinicao,
        CancellationToken cancellationToken = default)
    {
        var id = await ObterIdentidadeAsync();
        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var linkSeguro = WebUtility.HtmlEncode(linkRedefinicao);
        var barbearia = WebUtility.HtmlEncode(id.Nome);

        var corpo = $"""
            <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>!</p>
            <p>Recebemos um pedido para redefinir a senha da sua conta na <strong>{barbearia}</strong>.</p>
            {Botao(linkSeguro, "Redefinir minha senha", id.CorDestaque)}
            <p style="font-size: 13px; color: #6b7280;">Se o botão não funcionar, copie e cole este link:<br />{linkSeguro}</p>
            <p style="font-size: 12px; color: #9ca3af; margin-bottom: 0;">Este link expira em 30 minutos. Caso não tenha solicitado, ignore este e-mail.</p>
            """;

        await EnviarAsync(destinatario, $"Redefinição de senha — {id.Nome}", EnvolverLayout(id.Nome, id.CorBase, corpo), cancellationToken);
    }

    public async Task EnviarConfirmacaoAgendamentoAsync(
        string destinatario,
        string nome,
        string dataHoraFormatada,
        string servicosResumo,
        string valorFormatado,
        bool aguardandoTaxa,
        CancellationToken cancellationToken = default)
    {
        var id = await ObterIdentidadeAsync();
        if (!id.NotificacoesAtivas) return;

        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var dtSegura = WebUtility.HtmlEncode(dataHoraFormatada);
        var srvSeguro = WebUtility.HtmlEncode(servicosResumo);
        var valSeguro = WebUtility.HtmlEncode(valorFormatado);
        var statusTexto = aguardandoTaxa
            ? "Seu horário foi reservado temporariamente. Conclua o pagamento da taxa Pix na sua conta para confirmar."
            : "Seu agendamento está <strong>confirmado</strong>! Esperamos por você.";

        var corpo = $"""
            <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>!</p>
            <p>{statusTexto}</p>
            <div style="background: #f3f4f6; padding: 14px 16px; border-radius: 10px; font-size: 14px; margin: 18px 0;">
              <div><strong>Data e horário:</strong> {dtSegura}</div>
              <div style="margin-top: 6px;"><strong>Serviços:</strong> {srvSeguro}</div>
              <div style="margin-top: 6px;"><strong>Total previsto:</strong> {valSeguro}</div>
            </div>
            """;

        var assunto = aguardandoTaxa
            ? $"Reserva aguardando Pix — {id.Nome}"
            : $"Agendamento confirmado — {id.Nome}";

        await EnviarAsync(destinatario, assunto, EnvolverLayout(id.Nome, id.CorBase, corpo), cancellationToken);
    }

    public async Task EnviarCancelamentoAgendamentoAsync(
        string destinatario,
        string nome,
        string dataHoraFormatada,
        string? observacao,
        CancellationToken cancellationToken = default)
    {
        var id = await ObterIdentidadeAsync();
        if (!id.NotificacoesAtivas) return;

        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var dtSegura = WebUtility.HtmlEncode(dataHoraFormatada);
        var obsHtml = string.IsNullOrWhiteSpace(observacao)
            ? string.Empty
            : $"<p style=\"font-size: 13px; color: #4b5563;\">{WebUtility.HtmlEncode(observacao)}</p>";

        var corpo = $"""
            <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>.</p>
            <p>O seu agendamento do dia <strong>{dtSegura}</strong> foi <strong>cancelado</strong>.</p>
            {obsHtml}
            <p style="font-size: 13px; color: #6b7280; margin-bottom: 0;">Quando quiser, acesse o site para escolher um novo horário.</p>
            """;

        await EnviarAsync(destinatario, $"Agendamento cancelado — {id.Nome}", EnvolverLayout(id.Nome, id.CorBase, corpo), cancellationToken);
    }

    public async Task EnviarLembretePreAtendimentoAsync(
        string destinatario,
        string nome,
        string dataHoraFormatada,
        string servicosResumo,
        CancellationToken cancellationToken = default)
    {
        var id = await ObterIdentidadeAsync();
        if (!id.NotificacoesAtivas) return;

        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var dtSegura = WebUtility.HtmlEncode(dataHoraFormatada);
        var srvSeguro = WebUtility.HtmlEncode(servicosResumo);

        var corpo = $"""
            <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>!</p>
            <p>Passando para lembrar do seu atendimento em breve:</p>
            <div style="background: #f3f4f6; padding: 14px 16px; border-radius: 10px; font-size: 14px; margin: 18px 0;">
              <div><strong>Horário:</strong> {dtSegura}</div>
              <div style="margin-top: 6px;"><strong>Serviços:</strong> {srvSeguro}</div>
            </div>
            <p style="font-size: 13px; color: #6b7280; margin-bottom: 0;">Até já!</p>
            """;

        await EnviarAsync(destinatario, $"Lembrete de atendimento — {id.Nome}", EnvolverLayout(id.Nome, id.CorBase, corpo), cancellationToken);
    }

    public async Task EnviarOfertaEncaixeAsync(
        string destinatario,
        string nome,
        string horarioAtualFormatado,
        string novoHorarioFormatado,
        string linkResposta,
        int expiraEmMinutos,
        CancellationToken cancellationToken = default)
    {
        var id = await ObterIdentidadeAsync();
        if (!id.NotificacoesAtivas) return;

        var nomeSeguro = WebUtility.HtmlEncode(nome);
        var atualSeguro = WebUtility.HtmlEncode(horarioAtualFormatado);
        var novoSeguro = WebUtility.HtmlEncode(novoHorarioFormatado);
        var linkSeguro = WebUtility.HtmlEncode(linkResposta);

        var corpo = $"""
            <p style="margin-top: 0;">Olá, <strong>{nomeSeguro}</strong>!</p>
            <p>Abriu um horário mais cedo hoje! Deseja antecipar o seu atendimento?</p>
            <div style="background: #f3f4f6; padding: 14px 16px; border-radius: 10px; font-size: 14px; margin: 18px 0;">
              <div><strong>Seu horário atual:</strong> {atualSeguro}</div>
              <div style="margin-top: 6px;"><strong>Novo horário disponível:</strong> {novoSeguro}</div>
            </div>
            {Botao(linkSeguro, "Responder proposta de encaixe", id.CorDestaque)}
            <p style="font-size: 12px; color: #9ca3af; margin-bottom: 0;">
              Esta proposta expira em aproximadamente {expiraEmMinutos} minutos e vale para quem confirmar primeiro. Se preferir manter seu horário atual, basta recusar ou ignorar.
            </p>
            """;

        await EnviarAsync(destinatario, $"Vaga mais cedo disponível! — {id.Nome}", EnvolverLayout(id.Nome, id.CorBase, corpo), cancellationToken);
    }

    private static string Botao(string linkSeguro, string texto, string corDestaque) =>
        $"""
        <p style="margin: 24px 0;">
          <a href="{linkSeguro}" style="display: inline-block; background: {corDestaque}; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600;">
            {WebUtility.HtmlEncode(texto)}
          </a>
        </p>
        """;

    private static string EnvolverLayout(string nomeBarbearia, string corBase, string corpo) =>
        $"""
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #111827;">
          <div style="background: {corBase}; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 20px;">{WebUtility.HtmlEncode(nomeBarbearia)}</h1>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px; background: #ffffff;">
            {corpo}
          </div>
        </div>
        """;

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

    private async Task EnviarViaBrevoAsync(
        string destinatario,
        string assunto,
        string corpoHtml,
        CancellationToken cancellationToken)
    {
        var apiKey = _configuration["Email:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
            throw new InvalidOperationException("Email__ApiKey não configurada para o provedor Brevo.");

        var remetenteEmail = _configuration["Email:RemetenteEmail"] ?? "no-reply@kort.local";
        var remetenteNome = _configuration["Email:RemetenteNome"] ?? "Kort Barbearia";

        using var requisicao = new HttpRequestMessage(HttpMethod.Post, "https://api.brevo.com/v3/smtp/email");
        requisicao.Headers.Add("api-key", apiKey);
        requisicao.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        requisicao.Content = JsonContent.Create(new
        {
            sender = new { name = remetenteNome, email = remetenteEmail },
            to = new[] { new { email = destinatario } },
            subject = assunto,
            htmlContent = corpoHtml
        });

        using var resposta = await _httpClient.SendAsync(requisicao, cancellationToken);
        if (!resposta.IsSuccessStatusCode)
        {
            var detalhe = await resposta.Content.ReadAsStringAsync(cancellationToken);
            _logger.LogError(
                "Falha ao enviar e-mail via Brevo ({StatusCode}): {Detalhe}",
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

    private async Task<(string Nome, string CorBase, string CorDestaque, bool NotificacoesAtivas)> ObterIdentidadeAsync()
    {
        var config = await _configuracaoRepository.ObterAsync();
        return (
            string.IsNullOrWhiteSpace(config?.Nome) ? "Kort Barbearia" : config.Nome,
            string.IsNullOrWhiteSpace(config?.CorBase60) ? "#161a1d" : config.CorBase60,
            string.IsNullOrWhiteSpace(config?.CorDestaque10) ? "#660708" : config.CorDestaque10,
            config?.EmailNotificacoesAtivo ?? true
        );
    }
}
