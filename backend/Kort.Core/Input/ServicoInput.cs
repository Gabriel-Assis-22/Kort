using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class ServicoInput
{
    [Required(ErrorMessage = "Informe o nome do serviço.")]
    [MaxLength(120, ErrorMessage = "O nome deve ter no máximo 120 caracteres.")]
    public string Nome { get; set; } = string.Empty;

    [MaxLength(500, ErrorMessage = "A descrição deve ter no máximo 500 caracteres.")]
    public string? Descricao { get; set; }

    [Range(0, 100000, ErrorMessage = "O preço não pode ser negativo.")]
    public decimal Preco { get; set; }

    [Range(5, 480, ErrorMessage = "A duração deve ficar entre 5 e 480 minutos.")]
    public int DuracaoMinutos { get; set; }

    [MaxLength(500, ErrorMessage = "A URL da imagem deve ter no máximo 500 caracteres.")]
    public string? ImagemUrl { get; set; }

    public bool Ativo { get; set; } = true;
}
