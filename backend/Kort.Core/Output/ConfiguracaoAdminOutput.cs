namespace Kort.Core.Output;

public class ConfiguracaoAdminOutput : ConfiguracaoPublicaOutput
{
    public int Id { get; set; }
    public string? ChavePix { get; set; }
    public string? PixNomeRecebedor { get; set; }
    public string? PixCidade { get; set; }
    public bool WhatsAppAtivo { get; set; }
    public bool EmailNotificacoesAtivo { get; set; }
    public int MinutosAlertaPreAtendimento { get; set; }
    public int EncaixeExpiracaoMinutos { get; set; }
    public string? TvYoutubeUrl { get; set; }
    public int TvOverlayDuracaoSegundos { get; set; }
    public bool TvSomAtivo { get; set; }
    public string TvTokenAcesso { get; set; } = string.Empty;
    public DateTime AtualizadoEm { get; set; }
}
