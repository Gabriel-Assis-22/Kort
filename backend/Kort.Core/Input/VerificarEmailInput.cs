using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class VerificarEmailInput
{
    [Required(ErrorMessage = "Token de verificação é obrigatório.")]
    public string Token { get; set; } = string.Empty;
}
