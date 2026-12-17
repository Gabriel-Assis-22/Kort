namespace Kort.Core.Output;

public class ServicoOutput
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string? Descricao { get; set; }
    public decimal Preco { get; set; }
    public int DuracaoMinutos { get; set; }
    public string? ImagemUrl { get; set; }
    public bool Ativo { get; set; }
    public DateTime CriadoEm { get; set; }
    public DateTime AtualizadoEm { get; set; }
}

public class ResultadoExclusaoServicoOutput
{
    public bool Encontrado { get; set; }
    public bool ExcluidoFisicamente { get; set; }
    public bool Inativado { get; set; }
    public string Mensagem { get; set; } = string.Empty;
}
