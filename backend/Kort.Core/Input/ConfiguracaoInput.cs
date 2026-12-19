using System.ComponentModel.DataAnnotations;
using Kort.Core.Enums;

namespace Kort.Core.Input;

public class ConfiguracaoInput
{
    [Required(ErrorMessage = "Informe o nome da barbearia.")]
    [MaxLength(120)]
    public string Nome { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? LogoUrl { get; set; }

    [Required]
    [MaxLength(20)]
    public string CorBase60 { get; set; } = "#161a1d";

    [Required]
    [MaxLength(20)]
    public string CorSecundaria30 { get; set; } = "#d3d3d3";

    [Required]
    [MaxLength(20)]
    public string CorDestaque10 { get; set; } = "#660708";

    public EstiloSuperficie EstiloSuperficie { get; set; } = EstiloSuperficie.Glass;
    public ModoTema TemaInicial { get; set; } = ModoTema.Escuro;
    public bool AplicarTemaAosClientes { get; set; } = true;
    public bool ExibirSobreposicaoImagens { get; set; } = true;
    public bool ExibirArteBarbeiro { get; set; } = true;

    [MaxLength(300)]
    public string? Endereco { get; set; }

    [MaxLength(30)]
    public string? TelefoneContato { get; set; }

    public bool TaxaAgendamentoAtiva { get; set; }
    public TipoTaxa TaxaTipo { get; set; } = TipoTaxa.Fixo;

    [Range(0, 100000, ErrorMessage = "O valor da taxa não pode ser negativo.")]
    public decimal TaxaValor { get; set; }

    [Range(5, 1440, ErrorMessage = "O tempo limite de pagamento deve ficar entre 5 e 1440 minutos.")]
    public int TaxaExpiracaoMinutos { get; set; } = 30;

    [Range(0, 168, ErrorMessage = "A antecedência de cancelamento deve ficar entre 0 e 168 horas.")]
    public int HorasAntecedenciaCancelamento { get; set; } = 2;

    [MaxLength(140)]
    public string? ChavePix { get; set; }

    [MaxLength(25, ErrorMessage = "O nome do recebedor Pix deve ter no máximo 25 caracteres.")]
    public string? PixNomeRecebedor { get; set; }

    [MaxLength(15, ErrorMessage = "A cidade Pix deve ter no máximo 15 caracteres.")]
    public string? PixCidade { get; set; }

    public bool WhatsAppAtivo { get; set; }
    public bool EmailNotificacoesAtivo { get; set; } = true;

    [Range(0, 1440, ErrorMessage = "O alerta pré-atendimento deve ficar entre 0 e 1440 minutos.")]
    public int MinutosAlertaPreAtendimento { get; set; } = 10;

    [Range(5, 1440, ErrorMessage = "A expiração de encaixe deve ficar entre 5 e 1440 minutos.")]
    public int EncaixeExpiracaoMinutos { get; set; } = 30;

    [Range(5, 120, ErrorMessage = "O intervalo da grade deve ficar entre 5 e 120 minutos.")]
    public int IntervaloGradeMinutos { get; set; } = 15;

    [Required]
    [MaxLength(60)]
    public string FusoHorario { get; set; } = "America/Sao_Paulo";

    [MaxLength(500)]
    public string? TvYoutubeUrl { get; set; }

    [Range(5, 600, ErrorMessage = "A duração do overlay na TV deve ficar entre 5 e 600 segundos.")]
    public int TvOverlayDuracaoSegundos { get; set; } = 45;

    public bool TvSomAtivo { get; set; } = true;
}

public class TvPinInput
{
    [RegularExpression(@"^\d{4}$", ErrorMessage = "O PIN da TV deve conter exatamente 4 dígitos numéricos.")]
    public string? Pin { get; set; }
}
