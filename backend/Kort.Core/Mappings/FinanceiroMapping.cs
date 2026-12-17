using Kort.Core.Entities;
using Kort.Core.Enums;
using Kort.Core.Output;

namespace Kort.Core.Mappings;

public static class FinanceiroMapping
{
    public static LancamentoFinanceiroOutput ParaOutput(this LancamentoFinanceiro entity)
    {
        var ag = entity.Agendamento;
        var restante = entity.StatusPagamento is StatusPagamento.Pago or StatusPagamento.PagoComAjuste or StatusPagamento.TaxaRetida
            ? 0m
            : Math.Max(0m, entity.ValorPrevisto - entity.ValorTaxaPaga);

        return new LancamentoFinanceiroOutput
        {
            Id = entity.Id,
            AgendamentoId = entity.AgendamentoId,
            ClienteId = ag?.ClienteId ?? 0,
            ClienteNome = ag?.Cliente?.Nome ?? string.Empty,
            ClienteTelefone = ag?.Cliente?.TelefoneWhatsApp ?? string.Empty,
            DataHoraAtendimento = ag?.DataHoraInicio ?? entity.CriadoEm,
            StatusAgendamento = ag?.Status.ToString() ?? string.Empty,
            ServicosResumo = ag != null
                ? string.Join(" + ", ag.Servicos.OrderBy(s => s.Id).Select(s => s.NomeCongelado))
                : string.Empty,
            ValorPrevisto = entity.ValorPrevisto,
            ValorTaxaPaga = entity.ValorTaxaPaga,
            ValorFinalPago = entity.ValorFinalPago,
            ValorRestante = restante,
            StatusPagamento = entity.StatusPagamento.ToString(),
            FormaPagamento = entity.FormaPagamento?.ToString(),
            DataBaixa = entity.DataBaixa,
            Observacao = entity.Observacao
        };
    }
}
