namespace Kort.Core.Output;

public class ConfiguracaoPublicaOutput
{
    public string Nome { get; set; } = string.Empty;
    public string? LogoUrl { get; set; }
    public string CorBase60 { get; set; } = string.Empty;
    public string CorSecundaria30 { get; set; } = string.Empty;
    public string CorDestaque10 { get; set; } = string.Empty;
    public string EstiloSuperficie { get; set; } = string.Empty;
    public string TemaInicial { get; set; } = string.Empty;
    public bool AplicarTemaAosClientes { get; set; }
    public bool ExibirSobreposicaoImagens { get; set; }
    public bool ExibirArteBarbeiro { get; set; }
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
