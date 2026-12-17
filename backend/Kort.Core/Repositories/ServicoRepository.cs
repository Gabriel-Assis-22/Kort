using Kort.Core.Data;
using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public interface IServicoRepository
{
    Task<List<Servico>> ObterTodosAsync();
    Task<List<Servico>> ObterAtivosAsync();
    Task<Servico?> ObterPorIdAsync(int id);
    Task<bool> PossuiAgendamentosAsync(int servicoId);
    Task<Servico> AdicionarAsync(Servico servico);
    Task AtualizarAsync(Servico servico);
    Task ExcluirAsync(Servico servico);
}

public class ServicoRepository : IServicoRepository
{
    private readonly KortDbContext _context;

    public ServicoRepository(KortDbContext context)
    {
        _context = context;
    }

    public Task<List<Servico>> ObterTodosAsync()
    {
        return _context.Servicos
            .AsNoTracking()
            .OrderByDescending(x => x.Ativo)
            .ThenBy(x => x.Nome)
            .ToListAsync();
    }

    public Task<List<Servico>> ObterAtivosAsync()
    {
        return _context.Servicos
            .AsNoTracking()
            .Where(x => x.Ativo)
            .OrderBy(x => x.Nome)
            .ThenBy(x => x.Id)
            .ToListAsync();
    }

    public Task<Servico?> ObterPorIdAsync(int id)
    {
        return _context.Servicos.FirstOrDefaultAsync(x => x.Id == id);
    }

    public Task<bool> PossuiAgendamentosAsync(int servicoId)
    {
        return _context.AgendamentoServicos.AnyAsync(x => x.ServicoId == servicoId);
    }

    public async Task<Servico> AdicionarAsync(Servico servico)
    {
        _context.Servicos.Add(servico);
        await _context.SaveChangesAsync();
        return servico;
    }

    public async Task AtualizarAsync(Servico servico)
    {
        _context.Servicos.Update(servico);
        await _context.SaveChangesAsync();
    }

    public async Task ExcluirAsync(Servico servico)
    {
        _context.Servicos.Remove(servico);
        await _context.SaveChangesAsync();
    }
}
