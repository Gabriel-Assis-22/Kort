namespace Kort.Core.Output;

public class LancamentoFinanceiroOutput
{
    public int Id { get; set; }
    public int AgendamentoId { get; set; }
    public int ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public string ClienteTelefone { get; set; } = string.Empty;
    public DateTime DataHoraAtendimento { get; set; }
    public string StatusAgendamento { get; set; } = string.Empty;
    public string ServicosResumo { get; set; } = string.Empty;
    public decimal ValorPrevisto { get; set; }
    public decimal ValorTaxaPaga { get; set; }
    public decimal? ValorFinalPago { get; set; }
    public decimal ValorRestante { get; set; }
    public string StatusPagamento { get; set; } = string.Empty;
    public string? FormaPagamento { get; set; }
    public DateTime? DataBaixa { get; set; }
    public string? Observacao { get; set; }
}

public class ClienteFiadoOutput
{
    public int ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public string ClienteTelefone { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal TotalEmAberto { get; set; }
    public List<LancamentoFinanceiroOutput> Itens { get; set; } = new();
}

public class FiadoResumoOutput
{
    public decimal TotalGeralEmAberto { get; set; }
    public int TotalClientes { get; set; }
    public List<ClienteFiadoOutput> Clientes { get; set; } = new();
}

public class PontoEvolucaoFinanceiraOutput
{
    public string Data { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public decimal Bruto { get; set; }
    public decimal Liquido { get; set; }
    public int Quantidade { get; set; }
}

public class ServicoRankingOutput
{
    public string Nome { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal ReceitaTotal { get; set; }
}

public class FormaPagamentoResumoOutput
{
    public string Forma { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal Total { get; set; }
}

public class DashboardFinanceiroOutput
{
    public string DataInicio { get; set; } = string.Empty;
    public string DataFim { get; set; } = string.Empty;
    public decimal FaturamentoBruto { get; set; }
    public decimal FaturamentoLiquido { get; set; }
    public decimal TotalAReceber { get; set; }
    public decimal TotalFiado { get; set; }
    public decimal TotalTaxasRetidas { get; set; }
    public decimal TicketMedio { get; set; }
    public int QuantidadeAtendimentosPagos { get; set; }
    public int TotalAgendamentosPeriodo { get; set; }
    public int TotalCanceladosOuFaltas { get; set; }
    public decimal TaxaCancelamentoPercentual { get; set; }
    public List<PontoEvolucaoFinanceiraOutput> EvolucaoDiaria { get; set; } = new();
    public List<ServicoRankingOutput> ServicosMaisRealizados { get; set; } = new();
    public List<FormaPagamentoResumoOutput> PorFormaPagamento { get; set; } = new();
}
