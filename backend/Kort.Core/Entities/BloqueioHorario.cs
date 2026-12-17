namespace Kort.Core.Entities;

public class BloqueioHorario : EntidadeBase
{
    public DateTime DataHoraInicio { get; set; }
    public DateTime DataHoraFim { get; set; }
    public string? Motivo { get; set; }
}
