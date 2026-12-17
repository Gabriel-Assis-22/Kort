namespace Kort.Core.Output;

public class BannerOutput
{
    public int Id { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string ImagemUrl { get; set; } = string.Empty;
    public int Ordem { get; set; }
    public bool Ativo { get; set; }
    public DateTime? ValidoAte { get; set; }
    public DateTime CriadoEm { get; set; }
    public DateTime AtualizadoEm { get; set; }
}
