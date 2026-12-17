namespace Kort.Core.Entities;

public class RefreshToken : EntidadeBase
{
    public int UsuarioId { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public DateTime ExpiraEm { get; set; }
    public DateTime? RevogadoEm { get; set; }

    public Usuario Usuario { get; set; } = null!;
}
