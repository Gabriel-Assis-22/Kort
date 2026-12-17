namespace Kort.Core.Output;

public class UsuarioOutput
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string TelefoneWhatsApp { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool EmailVerificado { get; set; }
    public string Perfil { get; set; } = string.Empty;
}
