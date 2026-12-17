using Kort.Core.Data;
using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public interface IBannerRepository
{
    Task<List<BannerPromocional>> ObterTodosAsync();
    Task<List<BannerPromocional>> ObterPublicosAsync(DateTime referenciaUtc);
    Task<BannerPromocional?> ObterPorIdAsync(int id);
    Task<BannerPromocional> AdicionarAsync(BannerPromocional banner);
    Task AtualizarAsync(BannerPromocional banner);
    Task ExcluirAsync(BannerPromocional banner);
}

public class BannerRepository : IBannerRepository
{
    private readonly KortDbContext _context;

    public BannerRepository(KortDbContext context)
    {
        _context = context;
    }

    public Task<List<BannerPromocional>> ObterTodosAsync()
    {
        return _context.BannersPromocionais
            .AsNoTracking()
            .OrderBy(x => x.Ordem)
            .ThenBy(x => x.Id)
            .ToListAsync();
    }

    public Task<List<BannerPromocional>> ObterPublicosAsync(DateTime referenciaUtc)
    {
        return _context.BannersPromocionais
            .AsNoTracking()
            .Where(x => x.Ativo && (!x.ValidoAte.HasValue || x.ValidoAte.Value >= referenciaUtc))
            .OrderBy(x => x.Ordem)
            .ThenBy(x => x.Id)
            .ToListAsync();
    }

    public Task<BannerPromocional?> ObterPorIdAsync(int id)
    {
        return _context.BannersPromocionais.FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task<BannerPromocional> AdicionarAsync(BannerPromocional banner)
    {
        _context.BannersPromocionais.Add(banner);
        await _context.SaveChangesAsync();
        return banner;
    }

    public async Task AtualizarAsync(BannerPromocional banner)
    {
        _context.BannersPromocionais.Update(banner);
        await _context.SaveChangesAsync();
    }

    public async Task ExcluirAsync(BannerPromocional banner)
    {
        _context.BannersPromocionais.Remove(banner);
        await _context.SaveChangesAsync();
    }
}
