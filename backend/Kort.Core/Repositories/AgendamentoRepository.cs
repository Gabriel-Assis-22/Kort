using Kort.Core.Data;
using Kort.Core.Entities;
using Kort.Core.Enums;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public interface IAgendamentoRepository
{
    Task<T> ExecutarComLockAgendaAsync<T>(Func<Task<T>> acao, CancellationToken cancellationToken = default);
    Task<List<Servico>> ObterServicosAtivosPorIdsAsync(IEnumerable<int> ids);
    Task<ExpedienteSemanal?> ObterExpedientePorDiaAsync(int diaSemana);
    Task<List<BloqueioHorario>> ObterBloqueiosNoIntervaloAsync(DateTime inicioUtc, DateTime fimUtc);
    Task<List<Agendamento>> ObterAtivosNoIntervaloAsync(DateTime inicioUtc, DateTime fimUtc);
    Task<bool> ExisteBloqueioConflitanteAsync(DateTime inicioUtc, DateTime fimUtc);
    Task<bool> ExisteAgendamentoAtivoConflitanteAsync(DateTime inicioUtc, DateTime fimUtc, int? ignorarAgendamentoId = null);
    Task<Agendamento?> ObterPorIdAsync(int id);
    Task<List<Agendamento>> ObterPorClienteAsync(int clienteId);
    Task<List<Agendamento>> ObterTodosAsync(DateTime? dataInicioUtc, DateTime? dataFimUtc, StatusAgendamento? status);
    Task<List<Agendamento>> ObterAguardandoTaxaVencidosAsync(DateTime limiteCriacaoUtc);
    Task<List<Agendamento>> ObterPendentesNotificacaoPreAsync(DateTime agoraUtc, DateTime limiteUtc);
    Task<List<Agendamento>> ObterPendentesNotificacaoPosAsync(DateTime agoraUtc);
    Task AdicionarAsync(Agendamento agendamento);
    Task AdicionarLancamentoAsync(LancamentoFinanceiro lancamento);
    Task SalvarAsync();
}

public class AgendamentoRepository : IAgendamentoRepository
{
    // Chave fixa de advisory lock transacional para serializar gravações na agenda single-barber.
    private const long ChaveLockAgenda = 741852963L;

    private static readonly StatusAgendamento[] StatusAtivos =
        [StatusAgendamento.AguardandoTaxa, StatusAgendamento.Confirmado, StatusAgendamento.EmAndamento];

    private readonly KortDbContext _context;

    public AgendamentoRepository(KortDbContext context)
    {
        _context = context;
    }

    public async Task<T> ExecutarComLockAgendaAsync<T>(Func<Task<T>> acao, CancellationToken cancellationToken = default)
    {
        await using var transacao = await _context.Database.BeginTransactionAsync(cancellationToken);
        await _context.Database.ExecuteSqlAsync(
            $"SELECT pg_advisory_xact_lock({ChaveLockAgenda});",
            cancellationToken);

        var resultado = await acao();
        await transacao.CommitAsync(cancellationToken);
        return resultado;
    }

    public Task<List<Servico>> ObterServicosAtivosPorIdsAsync(IEnumerable<int> ids)
    {
        var lista = ids.Distinct().ToList();
        return _context.Servicos
            .AsNoTracking()
            .Where(s => lista.Contains(s.Id) && s.Ativo)
            .ToListAsync();
    }

    public Task<ExpedienteSemanal?> ObterExpedientePorDiaAsync(int diaSemana)
    {
        return _context.ExpedientesSemanais
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.DiaSemana == diaSemana);
    }

    public Task<List<BloqueioHorario>> ObterBloqueiosNoIntervaloAsync(DateTime inicioUtc, DateTime fimUtc)
    {
        return _context.BloqueiosHorario
            .AsNoTracking()
            .Where(b => b.DataHoraInicio < fimUtc && b.DataHoraFim > inicioUtc)
            .ToListAsync();
    }

    public Task<List<Agendamento>> ObterAtivosNoIntervaloAsync(DateTime inicioUtc, DateTime fimUtc)
    {
        return _context.Agendamentos
            .AsNoTracking()
            .Where(a => StatusAtivos.Contains(a.Status) && a.DataHoraInicio < fimUtc && a.DataHoraFim > inicioUtc)
            .ToListAsync();
    }

    public Task<bool> ExisteBloqueioConflitanteAsync(DateTime inicioUtc, DateTime fimUtc)
    {
        return _context.BloqueiosHorario
            .AnyAsync(b => b.DataHoraInicio < fimUtc && b.DataHoraFim > inicioUtc);
    }

    public Task<bool> ExisteAgendamentoAtivoConflitanteAsync(DateTime inicioUtc, DateTime fimUtc, int? ignorarAgendamentoId = null)
    {
        var query = _context.Agendamentos
            .Where(a => StatusAtivos.Contains(a.Status) && a.DataHoraInicio < fimUtc && a.DataHoraFim > inicioUtc);

        if (ignorarAgendamentoId.HasValue)
            query = query.Where(a => a.Id != ignorarAgendamentoId.Value);

        return query.AnyAsync();
    }

    public Task<Agendamento?> ObterPorIdAsync(int id)
    {
        return _context.Agendamentos
            .Include(a => a.Cliente)
            .Include(a => a.Servicos)
            .Include(a => a.LancamentoFinanceiro)
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    public Task<List<Agendamento>> ObterPorClienteAsync(int clienteId)
    {
        return _context.Agendamentos
            .AsNoTracking()
            .Include(a => a.Cliente)
            .Include(a => a.Servicos)
            .Include(a => a.LancamentoFinanceiro)
            .Where(a => a.ClienteId == clienteId)
            .OrderByDescending(a => a.DataHoraInicio)
            .ToListAsync();
    }

    public Task<List<Agendamento>> ObterTodosAsync(DateTime? dataInicioUtc, DateTime? dataFimUtc, StatusAgendamento? status)
    {
        var query = _context.Agendamentos
            .AsNoTracking()
            .Include(a => a.Cliente)
            .Include(a => a.Servicos)
            .Include(a => a.LancamentoFinanceiro)
            .AsQueryable();

        if (dataInicioUtc.HasValue)
            query = query.Where(a => a.DataHoraFim >= dataInicioUtc.Value);

        if (dataFimUtc.HasValue)
            query = query.Where(a => a.DataHoraInicio <= dataFimUtc.Value);

        if (status.HasValue)
            query = query.Where(a => a.Status == status.Value);

        return query.OrderBy(a => a.DataHoraInicio).ToListAsync();
    }

    public Task<List<Agendamento>> ObterAguardandoTaxaVencidosAsync(DateTime limiteCriacaoUtc)
    {
        return _context.Agendamentos
            .Include(a => a.LancamentoFinanceiro)
            .Where(a => a.Status == StatusAgendamento.AguardandoTaxa && a.CriadoEm <= limiteCriacaoUtc)
            .ToListAsync();
    }

    public Task<List<Agendamento>> ObterPendentesNotificacaoPreAsync(DateTime agoraUtc, DateTime limiteUtc)
    {
        return _context.Agendamentos
            .Include(a => a.Cliente)
            .Include(a => a.Servicos)
            .Where(a => a.Status == StatusAgendamento.Confirmado
                && !a.NotificacaoPreEnviada
                && a.DataHoraInicio > agoraUtc
                && a.DataHoraInicio <= limiteUtc)
            .OrderBy(a => a.DataHoraInicio)
            .ToListAsync();
    }

    public Task<List<Agendamento>> ObterPendentesNotificacaoPosAsync(DateTime agoraUtc)
    {
        return _context.Agendamentos
            .Include(a => a.Cliente)
            .Include(a => a.Servicos)
            .Include(a => a.LancamentoFinanceiro)
            .Where(a => (a.Status == StatusAgendamento.Confirmado || a.Status == StatusAgendamento.EmAndamento)
                && !a.NotificacaoPosEnviada
                && a.DataHoraFim <= agoraUtc
                && a.LancamentoFinanceiro != null
                && a.LancamentoFinanceiro.StatusPagamento == StatusPagamento.Pendente)
            .OrderBy(a => a.DataHoraFim)
            .ToListAsync();
    }

    public async Task AdicionarAsync(Agendamento agendamento)
    {
        _context.Agendamentos.Add(agendamento);
        await _context.SaveChangesAsync();
    }

    public async Task AdicionarLancamentoAsync(LancamentoFinanceiro lancamento)
    {
        _context.LancamentosFinanceiros.Add(lancamento);
        await _context.SaveChangesAsync();
    }

    public Task SalvarAsync() => _context.SaveChangesAsync();
}
