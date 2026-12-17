using Kort.Core.Data;
using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public interface IExpedienteRepository
{
    Task<List<ExpedienteSemanal>> ObterTodosAsync();
    Task<List<ExpedienteSemanal>> ObterTodosParaEdicaoAsync();
    Task SalvarAlteracoesAsync(IEnumerable<ExpedienteSemanal> novos);
}

public class ExpedienteRepository : IExpedienteRepository
{
    private readonly KortDbContext _context;

    public ExpedienteRepository(KortDbContext context)
    {
        _context = context;
    }

    public Task<List<ExpedienteSemanal>> ObterTodosAsync()
    {
        return _context.ExpedientesSemanais
            .AsNoTracking()
            .OrderBy(x => x.DiaSemana)
            .ToListAsync();
    }

    public Task<List<ExpedienteSemanal>> ObterTodosParaEdicaoAsync()
    {
        return _context.ExpedientesSemanais
            .OrderBy(x => x.DiaSemana)
            .ToListAsync();
    }

    public async Task SalvarAlteracoesAsync(IEnumerable<ExpedienteSemanal> novos)
    {
        var listaNovos = novos.ToList();
        if (listaNovos.Count > 0)
            _context.ExpedientesSemanais.AddRange(listaNovos);

        await _context.SaveChangesAsync();
    }
}
