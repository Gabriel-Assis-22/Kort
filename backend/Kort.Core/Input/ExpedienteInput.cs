using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class ExpedienteDiaInput
{
    [Range(0, 6, ErrorMessage = "DiaSemana deve ficar entre 0 (Domingo) e 6 (Sábado).")]
    public int DiaSemana { get; set; }

    public bool Ativo { get; set; }
    public TimeOnly HoraInicio { get; set; }
    public TimeOnly HoraFim { get; set; }
    public TimeOnly? PausaInicio { get; set; }
    public TimeOnly? PausaFim { get; set; }
}

public class AtualizarExpedienteInput
{
    [Required]
    [MinLength(1, ErrorMessage = "Informe ao menos um dia de expediente.")]
    public List<ExpedienteDiaInput> Dias { get; set; } = new();
}
