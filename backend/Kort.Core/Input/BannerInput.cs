using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class BannerInput
{
    [Required(ErrorMessage = "Informe o título do banner.")]
    [MaxLength(150, ErrorMessage = "O título deve ter no máximo 150 caracteres.")]
    public string Titulo { get; set; } = string.Empty;

    [Required(ErrorMessage = "Informe a URL da imagem do banner.")]
    [MaxLength(500, ErrorMessage = "A URL deve ter no máximo 500 caracteres.")]
    public string ImagemUrl { get; set; } = string.Empty;

    public int Ordem { get; set; }
    public bool Ativo { get; set; } = true;
    public DateTime? ValidoAte { get; set; }
}
