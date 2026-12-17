using Kort.Core.Data;
using Kort.Core.Entities;
using Kort.Core.Enums;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public interface IFinanceiroRepository
{
    Task<LancamentoFinanceiro?> ObterPorIdAsync(int id);
    Task<LancamentoFinanceiro?> ObterPorAgendamentoIdAsync(int agendamentoId);
    Task<List<LancamentoFinanceiro>> ObterLancamentosAsync(
        DateTime? inicioUtc,
        DateTime? fimUtc,
        StatusPagamento? status,
        bool incluirCanceladosSemTaxa);
    Task<List<LancamentoFinanceiro>> ObterFiadosAbertosAsync();
    Task<List<Agendamento>> ObterAgendamentosComFinanceiroAsync(DateTime inicioUtc, DateTime fimUtc);
    Task SalvarAsync();
}

public class FinanceiroRepository : IFinanceiroRepository
{
    private readonly KortDbContext _context;

    public FinanceiroRepository(KortDbContext context)
    {
        _context = context;
    }

    public Task<LancamentoFinanceiro?> ObterPorIdAsync(int id)
    {
        return _context.LancamentosFinanceiros
            .Include(l => l.Agendamento).ThenInclude(a => a.Cliente)
            .Include(l => l.Agendamento).ThenInclude(a => a.Servicos)
            .FirstOrDefaultAsync(l => l.Id == id);
    }

    public Task<LancamentoFinanceiro?> ObterPorAgendamentoIdAsync(int agendamentoId)
    {
        return _context.LancamentosFinanceiros
            .Include(l => l.Agendamento).ThenInclude(a => a.Cliente)
            .Include(l => l.Agendamento).ThenInclude(a => a.Servicos)
            .FirstOrDefaultAsync(l => l.AgendamentoId == agendamentoId);
    }

    public Task<List<LancamentoFinanceiro>> ObterLancamentosAsync(
        DateTime? inicioUtc,
        DateTime? fimUtc,
        StatusPagamento? status,
        bool incluirCanceladosSemTaxa)
    {
        var query = _context.LancamentosFinanceiros
            .AsNoTracking()
            .Include(l => l.Agendamento).ThenInclude(a => a.Cliente)
            .Include(l => l.Agendamento).ThenInclude(a => a.Servicos)
            .AsQueryable();

        if (!incluirCanceladosSemTaxa)
        {
            query = query.Where(l =>
                !((l.Agendamento.Status == StatusAgendamento.Cancelado || l.Agendamento.Status == StatusAgendamento.NaoCompareceu)
                  && l.StatusPagamento == StatusPagamento.Pendente
                  && l.ValorTaxaPaga == 0));
        }

        if (inicioUtc.HasValue)
            query = query.Where(l => l.Agendamento.DataHoraInicio >= inicioUtc.Value);

        if (fimUtc.HasValue)
            query = query.Where(l => l.Agendamento.DataHoraInicio < fimUtc.Value);

        if (status.HasValue)
            query = query.Where(l => l.StatusPagamento == status.Value);

        return query.OrderByDescending(l => l.Agendamento.DataHoraInicio).ToListAsync();
    }

    public Task<List<LancamentoFinanceiro>> ObterFiadosAbertosAsync()
    {
        return _context.LancamentosFinanceiros
            .AsNoTracking()
            .Include(l => l.Agendamento).ThenInclude(a => a.Cliente)
            .Include(l => l.Agendamento).ThenInclude(a => a.Servicos)
            .Where(l => l.StatusPagamento == StatusPagamento.Fiado)
            .OrderBy(l => l.Agendamento.DataHoraInicio)
            .ToListAsync();
    }

    public Task<List<Agendamento>> ObterAgendamentosComFinanceiroAsync(DateTime inicioUtc, DateTime fimUtc)
    {
        return _context.Agendamentos
            .AsNoTracking()
            .Include(a => a.LancamentoFinanceiro)
            .Include(a => a.Servicos)
            .Where(a => a.DataHoraInicio >= inicioUtc && a.DataHoraInicio < fimUtc)
            .ToListAsync();
    }

    public Task SalvarAsync() => _context.SaveChangesAsync();
}
