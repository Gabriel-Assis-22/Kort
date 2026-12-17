namespace Kort.Core.Entities;

public class AgendamentoServico : EntidadeBase
{
    public int AgendamentoId { get; set; }
    public int ServicoId { get; set; }
    public string NomeCongelado { get; set; } = string.Empty;
    public decimal PrecoCongelado { get; set; }
    public int DuracaoCongelada { get; set; }

    public Agendamento Agendamento { get; set; } = null!;
    public Servico Servico { get; set; } = null!;
}
