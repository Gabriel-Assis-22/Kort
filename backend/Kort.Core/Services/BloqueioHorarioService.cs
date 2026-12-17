using Kort.Core.Entities;
using Kort.Core.Exceptions;
using Kort.Core.Input;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;

namespace Kort.Core.Services;

public interface IBloqueioHorarioService
{
    Task<IEnumerable<BloqueioHorarioOutput>> ObterTodosAsync(DateTime? inicio, DateTime? fim, bool apenasFuturos);
    Task<BloqueioHorarioOutput?> ObterPorIdAsync(int id);
    Task<int> AdicionarAsync(BloqueioHorarioInput input);
    Task<bool> AtualizarAsync(int id, BloqueioHorarioInput input);
    Task<bool> ExcluirAsync(int id);
}

public class BloqueioHorarioService : IBloqueioHorarioService
{
    private readonly IBloqueioHorarioRepository _repository;

    public BloqueioHorarioService(IBloqueioHorarioRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<BloqueioHorarioOutput>> ObterTodosAsync(
        DateTime? inicio,
        DateTime? fim,
        bool apenasFuturos)
    {
        var itens = await _repository.ObterTodosAsync(
            ValidacaoHelper.ParaUtc(inicio),
            ValidacaoHelper.ParaUtc(fim),
            apenasFuturos,
            DateTime.UtcNow);

        return itens.Select(x => x.ParaOutput());
    }

    public async Task<BloqueioHorarioOutput?> ObterPorIdAsync(int id)
    {
        var item = await _repository.ObterPorIdAsync(id);
        return item?.ParaOutput();
    }

    public async Task<int> AdicionarAsync(BloqueioHorarioInput input)
    {
        var inicioUtc = ValidacaoHelper.ParaUtc(input.DataHoraInicio);
        var fimUtc = ValidacaoHelper.ParaUtc(input.DataHoraFim);

        if (fimUtc <= inicioUtc)
            throw new RegraNegocioException("A data/hora de término deve ser maior que a de início.");

        var bloqueio = new BloqueioHorario
        {
            DataHoraInicio = inicioUtc,
            DataHoraFim = fimUtc,
            Motivo = string.IsNullOrWhiteSpace(input.Motivo) ? null : input.Motivo.Trim()
        };

        await _repository.AdicionarAsync(bloqueio);
        return bloqueio.Id;
    }

    public async Task<bool> AtualizarAsync(int id, BloqueioHorarioInput input)
    {
        var bloqueio = await _repository.ObterPorIdAsync(id);
        if (bloqueio == null)
            return false;

        var inicioUtc = ValidacaoHelper.ParaUtc(input.DataHoraInicio);
        var fimUtc = ValidacaoHelper.ParaUtc(input.DataHoraFim);

        if (fimUtc <= inicioUtc)
            throw new RegraNegocioException("A data/hora de término deve ser maior que a de início.");

        bloqueio.DataHoraInicio = inicioUtc;
        bloqueio.DataHoraFim = fimUtc;
        bloqueio.Motivo = string.IsNullOrWhiteSpace(input.Motivo) ? null : input.Motivo.Trim();

        await _repository.AtualizarAsync(bloqueio);
        return true;
    }

    public async Task<bool> ExcluirAsync(int id)
    {
        var bloqueio = await _repository.ObterPorIdAsync(id);
        if (bloqueio == null)
            return false;

        await _repository.ExcluirAsync(bloqueio);
        return true;
    }
}
