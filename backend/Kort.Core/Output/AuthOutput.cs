namespace Kort.Core.Output;

public class AuthOutput
{
    public string AccessToken { get; set; } = string.Empty;
    public DateTime AccessTokenExpiraEm { get; set; }
    public string RefreshToken { get; set; } = string.Empty;
    public DateTime RefreshTokenExpiraEm { get; set; }
    public UsuarioOutput Usuario { get; set; } = null!;
}
