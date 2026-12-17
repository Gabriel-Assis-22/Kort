using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class ReenviarVerificacaoInput
{
    [Required(ErrorMessage = "Informe seu e-mail.")]
    [EmailAddress(ErrorMessage = "Informe um e-mail válido.")]
    public string Email { get; set; } = string.Empty;
}
