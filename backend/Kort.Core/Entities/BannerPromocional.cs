namespace Kort.Core.Entities;

public class BannerPromocional : EntidadeBase
{
    public string Titulo { get; set; } = string.Empty;
    public string ImagemUrl { get; set; } = string.Empty;
    public int Ordem { get; set; }
    public bool Ativo { get; set; } = true;
    public DateTime? ValidoAte { get; set; }
}
