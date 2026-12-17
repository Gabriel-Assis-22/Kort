using Kort.Core.Data;
using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public class ConfiguracaoRepository : IConfiguracaoRepository
{
    private readonly KortDbContext _context;

    public ConfiguracaoRepository(KortDbContext context)
    {
        _context = context;
    }

    public async Task<BarbeariaConfig?> ObterAsync()
    {
        return await _context.BarbeariaConfigs
            .AsNoTracking()
            .OrderBy(x => x.Id)
            .FirstOrDefaultAsync();
    }

    public async Task<BarbeariaConfig?> ObterParaEdicaoAsync()
    {
        return await _context.BarbeariaConfigs
            .OrderBy(x => x.Id)
            .FirstOrDefaultAsync();
    }

    public async Task AtualizarAsync(BarbeariaConfig config)
    {
        _context.BarbeariaConfigs.Update(config);
        await _context.SaveChangesAsync();
    }
}
