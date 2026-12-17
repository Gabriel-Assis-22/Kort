namespace Kort.Core.Integrations.Email;

public interface IEmailService
{
    Task EnviarAsync(
        string destinatario,
        string assunto,
        string corpoHtml,
        CancellationToken cancellationToken = default);

    // Transacionais críticos: sempre enviados, independente de EmailNotificacoesAtivo.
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

    // Operacionais: respeitam a chave BarbeariaConfig.EmailNotificacoesAtivo.
    Task EnviarConfirmacaoAgendamentoAsync(
        string destinatario,
        string nome,
        string dataHoraFormatada,
        string servicosResumo,
        string valorFormatado,
        bool aguardandoTaxa,
        CancellationToken cancellationToken = default);

    Task EnviarCancelamentoAgendamentoAsync(
        string destinatario,
        string nome,
        string dataHoraFormatada,
        string? observacao,
        CancellationToken cancellationToken = default);

    Task EnviarLembretePreAtendimentoAsync(
        string destinatario,
        string nome,
        string dataHoraFormatada,
        string servicosResumo,
        CancellationToken cancellationToken = default);

    Task EnviarOfertaEncaixeAsync(
        string destinatario,
        string nome,
        string horarioAtualFormatado,
        string novoHorarioFormatado,
        string linkResposta,
        int expiraEmMinutos,
        CancellationToken cancellationToken = default);
}
