using Kort.Core.Enums;

namespace Kort.Core.Entities;

public class OfertaEncaixe : EntidadeBase
{
    public int AgendamentoCanceladoId { get; set; }
    public int AgendamentoAlvoId { get; set; }
    public DateTime NovoInicioProposto { get; set; }
    public DateTime NovoFimProposto { get; set; }
    public string TokenResposta { get; set; } = string.Empty;
    public StatusOfertaEncaixe Status { get; set; } = StatusOfertaEncaixe.Enviada;
    public DateTime ExpiraEm { get; set; }

    public Agendamento AgendamentoCancelado { get; set; } = null!;
    public Agendamento AgendamentoAlvo { get; set; } = null!;
}
