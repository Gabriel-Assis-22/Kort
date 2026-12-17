using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class RedefinirSenhaInput
{
    [Required(ErrorMessage = "Token de redefinição é obrigatório.")]
    public string Token { get; set; } = string.Empty;

    [Required(ErrorMessage = "Informe a nova senha.")]
    [MinLength(6, ErrorMessage = "A nova senha deve ter pelo menos 6 caracteres.")]
    [MaxLength(100, ErrorMessage = "A nova senha deve ter no máximo 100 caracteres.")]
    public string NovaSenha { get; set; } = string.Empty;
}
