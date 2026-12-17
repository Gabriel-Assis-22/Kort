namespace Kort.Core.Entities;

public class ExpedienteSemanal : EntidadeBase
{
    // 0 = Domingo, 1 = Segunda, ..., 6 = Sabado
    public int DiaSemana { get; set; }
    public bool Ativo { get; set; }
    public TimeOnly HoraInicio { get; set; }
    public TimeOnly HoraFim { get; set; }
    public TimeOnly? PausaInicio { get; set; }
    public TimeOnly? PausaFim { get; set; }
}
