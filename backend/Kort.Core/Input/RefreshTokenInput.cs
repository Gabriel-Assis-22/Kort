using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class RefreshTokenInput
{
    [Required(ErrorMessage = "Refresh token é obrigatório.")]
    public string RefreshToken { get; set; } = string.Empty;
}
