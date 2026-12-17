namespace Kort.Core.Output;

public class BloqueioHorarioOutput
{
    public int Id { get; set; }
    public DateTime DataHoraInicio { get; set; }
    public DateTime DataHoraFim { get; set; }
    public string? Motivo { get; set; }
    public DateTime CriadoEm { get; set; }
}
