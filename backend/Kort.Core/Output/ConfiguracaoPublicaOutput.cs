namespace Kort.Core.Output;

public class ConfiguracaoPublicaOutput
{
    public string Nome { get; set; } = string.Empty;
    public string? LogoUrl { get; set; }
    public string CorPrimaria { get; set; } = string.Empty;
    public string CorSecundaria { get; set; } = string.Empty;
    public string? Endereco { get; set; }
    public string? TelefoneContato { get; set; }
    public bool TaxaAgendamentoAtiva { get; set; }
    public string TaxaTipo { get; set; } = string.Empty;
    public decimal TaxaValor { get; set; }
    public int TaxaExpiracaoMinutos { get; set; }
    public int HorasAntecedenciaCancelamento { get; set; }
    public int IntervaloGradeMinutos { get; set; }
    public string FusoHorario { get; set; } = string.Empty;
}
