using Kort.Core.Entities;
using Kort.Core.Enums;
using Kort.Core.Output;

namespace Kort.Core.Mappings;

public static class AgendamentoMapping
{
    public static AgendamentoOutput ParaOutput(this Agendamento entity, int taxaExpiracaoMinutos)
    {
        var lancamento = entity.LancamentoFinanceiro;
        var valorTaxaPaga = lancamento?.ValorTaxaPaga ?? 0m;
        var restante = Math.Max(0m, entity.ValorTotalPrevisto - valorTaxaPaga);
        var aguardandoTaxa = entity.Status == StatusAgendamento.AguardandoTaxa;

        return new AgendamentoOutput
        {
            Id = entity.Id,
            ClienteId = entity.ClienteId,
            ClienteNome = entity.Cliente?.Nome ?? string.Empty,
            ClienteTelefone = entity.Cliente?.TelefoneWhatsApp ?? string.Empty,
            ClienteEmail = entity.Cliente?.Email ?? string.Empty,
            DataHoraInicio = entity.DataHoraInicio,
            DataHoraFim = entity.DataHoraFim,
            ObservacaoCliente = entity.ObservacaoCliente,
            Status = entity.Status.ToString(),
            ValorTotalPrevisto = entity.ValorTotalPrevisto,
            ValorTaxaPrevista = entity.ValorTaxaPrevista,
            ValorTaxaPaga = valorTaxaPaga,
            ValorRestante = restante,
            StatusPagamento = lancamento?.StatusPagamento.ToString() ?? StatusPagamento.Pendente.ToString(),
            PixBrCodeCopiaECola = aguardandoTaxa ? lancamento?.PixBrCodeCopiaECola : null,
            TaxaExpiraEm = aguardandoTaxa ? entity.CriadoEm.AddMinutes(taxaExpiracaoMinutos) : null,
            CriadoEm = entity.CriadoEm,
            Servicos = entity.Servicos
                .OrderBy(s => s.Id)
                .Select(s => new AgendamentoServicoOutput
                {
                    Id = s.Id,
                    ServicoId = s.ServicoId,
                    Nome = s.NomeCongelado,
                    Preco = s.PrecoCongelado,
                    DuracaoMinutos = s.DuracaoCongelada
                })
                .ToList()
        };
    }
}
