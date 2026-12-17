using Kort.Core.Data;
using Kort.Core.Entities;
using Kort.Core.Enums;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public interface IOfertaEncaixeRepository
{
    Task<List<Agendamento>> ObterCandidatosPosterioresNoDiaAsync(
        DateTime inicioVagaUtc,
        DateTime fimDiaUtc,
        int ignorarAgendamentoId);
    Task<OfertaEncaixe?> ObterPorTokenHashAsync(string tokenHash);
    Task<List<OfertaEncaixe>> ObterAtivasParaExpirarAsync(
        int agendamentoCanceladoId,
        int agendamentoAlvoId,
        int ignorarOfertaId);
    Task<List<OfertaEncaixe>> ObterExpiradasAsync(DateTime agoraUtc);
    Task AdicionarVariosAsync(IEnumerable<OfertaEncaixe> ofertas);
    Task SalvarAsync();
}

public class OfertaEncaixeRepository : IOfertaEncaixeRepository
{
    private readonly KortDbContext _context;

    public OfertaEncaixeRepository(KortDbContext context)
    {
        _context = context;
    }

    public Task<List<Agendamento>> ObterCandidatosPosterioresNoDiaAsync(
        DateTime inicioVagaUtc,
        DateTime fimDiaUtc,
        int ignorarAgendamentoId)
    {
        return _context.Agendamentos
            .AsNoTracking()
            .Include(a => a.Cliente)
            .Include(a => a.Servicos)
            .Where(a => a.Id != ignorarAgendamentoId
                && a.Status == StatusAgendamento.Confirmado
                && a.DataHoraInicio > inicioVagaUtc
                && a.DataHoraInicio < fimDiaUtc)
            .OrderByDescending(a => a.DataHoraInicio)
            .ToListAsync();
    }

    public Task<OfertaEncaixe?> ObterPorTokenHashAsync(string tokenHash)
    {
        return _context.OfertasEncaixe
            .Include(o => o.AgendamentoAlvo).ThenInclude(a => a.Cliente)
            .Include(o => o.AgendamentoAlvo).ThenInclude(a => a.Servicos)
            .FirstOrDefaultAsync(o => o.TokenResposta == tokenHash);
    }

    public Task<List<OfertaEncaixe>> ObterAtivasParaExpirarAsync(
        int agendamentoCanceladoId,
        int agendamentoAlvoId,
        int ignorarOfertaId)
    {
        return _context.OfertasEncaixe
            .Where(o => o.Id != ignorarOfertaId
                && o.Status == StatusOfertaEncaixe.Enviada
                && (o.AgendamentoCanceladoId == agendamentoCanceladoId || o.AgendamentoAlvoId == agendamentoAlvoId))
            .ToListAsync();
    }

    public Task<List<OfertaEncaixe>> ObterExpiradasAsync(DateTime agoraUtc)
    {
        return _context.OfertasEncaixe
            .Where(o => o.Status == StatusOfertaEncaixe.Enviada && o.ExpiraEm <= agoraUtc)
            .ToListAsync();
    }

    public async Task AdicionarVariosAsync(IEnumerable<OfertaEncaixe> ofertas)
    {
        _context.OfertasEncaixe.AddRange(ofertas);
        await _context.SaveChangesAsync();
    }

    public Task SalvarAsync() => _context.SaveChangesAsync();
}
