using System.ComponentModel.DataAnnotations;
using Kort.Core.Enums;

namespace Kort.Core.Input;

public enum AcaoFechamento
{
    Confirmar = 1,
    Ajustar = 2,
    Fiado = 3
}

public class FecharAtendimentoInput
{
    [Required]
    public AcaoFechamento Acao { get; set; }

    [Range(0, 100000, ErrorMessage = "O valor final não pode ser negativo.")]
    public decimal? ValorFinalPago { get; set; }

    public FormaPagamento? FormaPagamento { get; set; }

    [MaxLength(500, ErrorMessage = "A observação deve ter no máximo 500 caracteres.")]
    public string? Observacao { get; set; }
}

public class BaixarFiadoInput
{
    [Required(ErrorMessage = "Informe a forma de pagamento.")]
    public FormaPagamento FormaPagamento { get; set; }

    [Range(0, 100000, ErrorMessage = "O valor final não pode ser negativo.")]
    public decimal? ValorFinalPago { get; set; }

    [MaxLength(500, ErrorMessage = "A observação deve ter no máximo 500 caracteres.")]
    public string? Observacao { get; set; }
}
