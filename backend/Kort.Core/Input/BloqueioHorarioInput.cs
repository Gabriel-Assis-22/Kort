using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class BloqueioHorarioInput
{
    [Required]
    public DateTime DataHoraInicio { get; set; }

    [Required]
    public DateTime DataHoraFim { get; set; }

    [MaxLength(250, ErrorMessage = "O motivo deve ter no máximo 250 caracteres.")]
    public string? Motivo { get; set; }
}
