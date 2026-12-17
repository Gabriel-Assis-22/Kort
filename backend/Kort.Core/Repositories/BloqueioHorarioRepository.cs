using Kort.Core.Data;
using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public interface IBloqueioHorarioRepository
{
    Task<List<BloqueioHorario>> ObterTodosAsync(DateTime? inicioUtc, DateTime? fimUtc, bool apenasFuturos, DateTime agoraUtc);
    Task<BloqueioHorario?> ObterPorIdAsync(int id);
    Task<BloqueioHorario> AdicionarAsync(BloqueioHorario bloqueio);
    Task AtualizarAsync(BloqueioHorario bloqueio);
    Task ExcluirAsync(BloqueioHorario bloqueio);
}

public class BloqueioHorarioRepository : IBloqueioHorarioRepository
{
    private readonly KortDbContext _context;

    public BloqueioHorarioRepository(KortDbContext context)
    {
        _context = context;
    }

    public Task<List<BloqueioHorario>> ObterTodosAsync(
        DateTime? inicioUtc,
        DateTime? fimUtc,
        bool apenasFuturos,
        DateTime agoraUtc)
    {
        var query = _context.BloqueiosHorario.AsNoTracking().AsQueryable();

        if (apenasFuturos)
            query = query.Where(x => x.DataHoraFim >= agoraUtc);

        if (inicioUtc.HasValue)
            query = query.Where(x => x.DataHoraFim >= inicioUtc.Value);

        if (fimUtc.HasValue)
            query = query.Where(x => x.DataHoraInicio <= fimUtc.Value);

        return query.OrderBy(x => x.DataHoraInicio).ToListAsync();
    }

    public Task<BloqueioHorario?> ObterPorIdAsync(int id)
    {
        return _context.BloqueiosHorario.FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task<BloqueioHorario> AdicionarAsync(BloqueioHorario bloqueio)
    {
        _context.BloqueiosHorario.Add(bloqueio);
        await _context.SaveChangesAsync();
        return bloqueio;
    }

    public async Task AtualizarAsync(BloqueioHorario bloqueio)
    {
        _context.BloqueiosHorario.Update(bloqueio);
        await _context.SaveChangesAsync();
    }

    public async Task ExcluirAsync(BloqueioHorario bloqueio)
    {
        _context.BloqueiosHorario.Remove(bloqueio);
        await _context.SaveChangesAsync();
    }
}
