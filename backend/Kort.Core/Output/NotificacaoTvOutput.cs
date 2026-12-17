namespace Kort.Core.Output;

public class TvAtendimentoOutput
{
    public int Id { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public string ServicosResumo { get; set; } = string.Empty;
    public DateTime DataHoraInicio { get; set; }
    public DateTime DataHoraFim { get; set; }
    public string HoraInicioLocal { get; set; } = string.Empty;
    public string HoraFimLocal { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ObservacaoCliente { get; set; }
}

public class TvRecadoOutput
{
    public int AgendamentoId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public string HoraInicioLocal { get; set; } = string.Empty;
    public string Mensagem { get; set; } = string.Empty;
}

public class TvEstadoOutput
{
    public string NomeBarbearia { get; set; } = string.Empty;
    public string? LogoUrl { get; set; }
    public string CorBase60 { get; set; } = "#161a1d";
    public string CorSecundaria30 { get; set; } = "#d3d3d3";
    public string CorDestaque10 { get; set; } = "#660708";
    public string EstiloSuperficie { get; set; } = "Glass";
    public bool ExibirArteBarbeiro { get; set; } = true;
    public string? TvYoutubeUrl { get; set; }
    public int TvOverlayDuracaoSegundos { get; set; } = 45;
    public bool TvSomAtivo { get; set; } = true;
    public string FusoHorario { get; set; } = "America/Sao_Paulo";
    public DateTime AtualizadoEmUtc { get; set; } = DateTime.UtcNow;
    public List<TvAtendimentoOutput> ProximosAtendimentos { get; set; } = new();
    public List<TvRecadoOutput> Recados { get; set; } = new();
}

public class EventoNotificacaoOutput
{
    public string Tipo { get; set; } = string.Empty;
    public string Titulo { get; set; } = string.Empty;
    public string Mensagem { get; set; } = string.Empty;
    public string? UrlDestino { get; set; }
    public bool ExibirOverlayTv { get; set; } = true;
    public int? AgendamentoId { get; set; }
    public string? ClienteNome { get; set; }
    public string? ServicosResumo { get; set; }
    public decimal? ValorPrevisto { get; set; }
    public decimal? ValorTaxaPaga { get; set; }
    public DateTime OcorridoEmUtc { get; set; } = DateTime.UtcNow;
}
