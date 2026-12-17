using Kort.Core.Enums;

namespace Kort.Core.Entities;

public class BarbeariaConfig : EntidadeBase
{
    public string Nome { get; set; } = "Kort Barbearia";
    public string? LogoUrl { get; set; }
    public string CorBase60 { get; set; } = "#161a1d";
    public string CorSecundaria30 { get; set; } = "#d3d3d3";
    public string CorDestaque10 { get; set; } = "#660708";
    public EstiloSuperficie EstiloSuperficie { get; set; } = EstiloSuperficie.Glass;
    public ModoTema TemaInicial { get; set; } = ModoTema.Escuro;
    public bool AplicarTemaAosClientes { get; set; } = true;
    public bool ExibirSobreposicaoImagens { get; set; } = true;
    public bool ExibirArteBarbeiro { get; set; } = true;
    public string? Endereco { get; set; }
    public string? TelefoneContato { get; set; }

    public bool TaxaAgendamentoAtiva { get; set; }
    public TipoTaxa TaxaTipo { get; set; } = TipoTaxa.Fixo;
    public decimal TaxaValor { get; set; }
    public int TaxaExpiracaoMinutos { get; set; } = 30;
    public int HorasAntecedenciaCancelamento { get; set; } = 2;

    public string? ChavePix { get; set; }
    public string? PixNomeRecebedor { get; set; }
    public string? PixCidade { get; set; }

    public bool WhatsAppAtivo { get; set; }
    public bool EmailNotificacoesAtivo { get; set; } = true;
    public int MinutosAlertaPreAtendimento { get; set; } = 10;

    public int EncaixeExpiracaoMinutos { get; set; } = 30;
    public int IntervaloGradeMinutos { get; set; } = 15;
    public string FusoHorario { get; set; } = "America/Sao_Paulo";

    public string? TvYoutubeUrl { get; set; }
    public int TvOverlayDuracaoSegundos { get; set; } = 45;
    public bool TvSomAtivo { get; set; } = true;
    public string TvTokenAcesso { get; set; } = string.Empty;
}
