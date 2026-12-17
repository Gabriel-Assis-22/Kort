using Kort.Core.Enums;

namespace Kort.Core.Entities;

public class Agendamento : EntidadeBase
{
    public int ClienteId { get; set; }
    public DateTime DataHoraInicio { get; set; }
    public DateTime DataHoraFim { get; set; }
    public string? ObservacaoCliente { get; set; }
    public StatusAgendamento Status { get; set; } = StatusAgendamento.Confirmado;
    public decimal ValorTotalPrevisto { get; set; }
    public decimal ValorTaxaPrevista { get; set; }
    public bool NotificacaoPreEnviada { get; set; }
    public bool NotificacaoPosEnviada { get; set; }

    public Usuario Cliente { get; set; } = null!;
    public ICollection<AgendamentoServico> Servicos { get; set; } = new List<AgendamentoServico>();
    public LancamentoFinanceiro? LancamentoFinanceiro { get; set; }
}
