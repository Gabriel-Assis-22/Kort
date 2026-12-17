using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class CadastroClienteInput
{
    [Required(ErrorMessage = "Informe seu nome completo.")]
    [MaxLength(150, ErrorMessage = "O nome deve ter no máximo 150 caracteres.")]
    public string Nome { get; set; } = string.Empty;

    [Required(ErrorMessage = "Informe seu número de WhatsApp.")]
    [MaxLength(30, ErrorMessage = "O telefone deve ter no máximo 30 caracteres.")]
    public string TelefoneWhatsApp { get; set; } = string.Empty;

    [Required(ErrorMessage = "Informe seu e-mail.")]
    [EmailAddress(ErrorMessage = "Informe um e-mail válido.")]
    [MaxLength(180, ErrorMessage = "O e-mail deve ter no máximo 180 caracteres.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Informe uma senha.")]
    [MinLength(6, ErrorMessage = "A senha deve ter pelo menos 6 caracteres.")]
    [MaxLength(100, ErrorMessage = "A senha deve ter no máximo 100 caracteres.")]
    public string Senha { get; set; } = string.Empty;
}
