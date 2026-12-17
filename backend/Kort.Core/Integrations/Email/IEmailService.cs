namespace Kort.Core.Integrations.Email;

public interface IEmailService
{
    Task EnviarAsync(
        string destinatario,
        string assunto,
        string corpoHtml,
        CancellationToken cancellationToken = default);

    Task EnviarVerificacaoEmailAsync(
        string destinatario,
        string nome,
        string linkConfirmacao,
        CancellationToken cancellationToken = default);

    Task EnviarRecuperacaoSenhaAsync(
        string destinatario,
        string nome,
        string linkRedefinicao,
        CancellationToken cancellationToken = default);
}
