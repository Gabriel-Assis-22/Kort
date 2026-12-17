namespace Kort.Core.Output;

public class HorarioDisponivelOutput
{
    public DateTime DataHoraInicioUtc { get; set; }
    public DateTime DataHoraFimUtc { get; set; }
    public string HoraInicioLocal { get; set; } = string.Empty;
    public string HoraFimLocal { get; set; } = string.Empty;
}

public class DisponibilidadeOutput
{
    public string Data { get; set; } = string.Empty;
    public string FusoHorario { get; set; } = string.Empty;
    public int DuracaoTotalMinutos { get; set; }
    public decimal ValorTotalPrevisto { get; set; }
    public bool TaxaAgendamentoAtiva { get; set; }
    public decimal ValorTaxaPrevista { get; set; }
    public string? MotivoIndisponibilidade { get; set; }
    public List<HorarioDisponivelOutput> Horarios { get; set; } = new();
}

public class AgendamentoServicoOutput
{
    public int Id { get; set; }
    public int ServicoId { get; set; }
    public string Nome { get; set; } = string.Empty;
    public decimal Preco { get; set; }
    public int DuracaoMinutos { get; set; }
}

public class AgendamentoOutput
{
    public int Id { get; set; }
    public int ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public string ClienteTelefone { get; set; } = string.Empty;
    public string ClienteEmail { get; set; } = string.Empty;
    public DateTime DataHoraInicio { get; set; }
    public DateTime DataHoraFim { get; set; }
    public string? ObservacaoCliente { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal ValorTotalPrevisto { get; set; }
    public decimal ValorTaxaPrevista { get; set; }
    public decimal ValorTaxaPaga { get; set; }
    public decimal ValorRestante { get; set; }
    public string StatusPagamento { get; set; } = string.Empty;
    public string? PixBrCodeCopiaECola { get; set; }
    public DateTime? TaxaExpiraEm { get; set; }
    public DateTime CriadoEm { get; set; }
    public List<AgendamentoServicoOutput> Servicos { get; set; } = new();
}

public class ResultadoCancelamentoOutput
{
    public int AgendamentoId { get; set; }
    public bool TaxaRetida { get; set; }
    public decimal ValorTaxaRetida { get; set; }
    public string Mensagem { get; set; } = string.Empty;
}
