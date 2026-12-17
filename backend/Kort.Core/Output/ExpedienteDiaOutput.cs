namespace Kort.Core.Output;

public class ExpedienteDiaOutput
{
    public int Id { get; set; }
    public int DiaSemana { get; set; }
    public bool Ativo { get; set; }
    public TimeOnly HoraInicio { get; set; }
    public TimeOnly HoraFim { get; set; }
    public TimeOnly? PausaInicio { get; set; }
    public TimeOnly? PausaFim { get; set; }
}
