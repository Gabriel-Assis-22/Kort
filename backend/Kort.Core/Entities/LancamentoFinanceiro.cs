using Kort.Core.Enums;

namespace Kort.Core.Entities;

public class LancamentoFinanceiro : EntidadeBase
{
    public int AgendamentoId { get; set; }
    public decimal ValorPrevisto { get; set; }
    public decimal ValorTaxaPaga { get; set; }
    public decimal? ValorFinalPago { get; set; }
    public StatusPagamento StatusPagamento { get; set; } = StatusPagamento.Pendente;
    public FormaPagamento? FormaPagamento { get; set; }
    public string? PixBrCodeCopiaECola { get; set; }
    public DateTime? DataBaixa { get; set; }
    public string? Observacao { get; set; }

    public Agendamento Agendamento { get; set; } = null!;
}
