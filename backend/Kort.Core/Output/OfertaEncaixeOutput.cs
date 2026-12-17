namespace Kort.Core.Output;

/// <summary>
/// Dados mínimos exibidos na página pública /encaixe/:token (sem expor e-mail ou telefone do cliente).
/// </summary>
public class OfertaEncaixePublicaOutput
{
    public string PrimeiroNome { get; set; } = string.Empty;
    public DateTime HorarioAtualInicio { get; set; }
    public DateTime HorarioAtualFim { get; set; }
    public DateTime NovoInicioProposto { get; set; }
    public DateTime NovoFimProposto { get; set; }
    public string ServicosResumo { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime ExpiraEm { get; set; }
    public bool Expirada { get; set; }
    public bool PodeResponder { get; set; }
}

public class ResultadoRespostaEncaixeOutput
{
    public string Status { get; set; } = string.Empty;
    public string Mensagem { get; set; } = string.Empty;
}
