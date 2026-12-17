using System.ComponentModel.DataAnnotations;
using Kort.Core.Enums;

namespace Kort.Core.Input;

public class CriarAgendamentoInput
{
    [Required(ErrorMessage = "Selecione ao menos um serviço.")]
    [MinLength(1, ErrorMessage = "Selecione ao menos um serviço.")]
    public List<int> ServicoIds { get; set; } = new();

    [Required(ErrorMessage = "Informe a data e hora de início.")]
    public DateTime DataHoraInicio { get; set; }

    [MaxLength(500, ErrorMessage = "O recado deve ter no máximo 500 caracteres.")]
    public string? ObservacaoCliente { get; set; }
}

public class AtualizarStatusAgendamentoInput
{
    [Required]
    public StatusAgendamento Status { get; set; }
}

public class AtualizarObservacaoInput
{
    [MaxLength(500, ErrorMessage = "O recado deve ter no máximo 500 caracteres.")]
    public string? ObservacaoCliente { get; set; }
}
