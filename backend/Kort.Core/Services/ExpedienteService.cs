using Kort.Core.Entities;
using Kort.Core.Exceptions;
using Kort.Core.Input;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;

namespace Kort.Core.Services;

public interface IExpedienteService
{
    Task<IEnumerable<ExpedienteDiaOutput>> ObterTodosAsync();
    Task<IEnumerable<ExpedienteDiaOutput>> AtualizarAsync(AtualizarExpedienteInput input);
}

public class ExpedienteService : IExpedienteService
{
    private static readonly string[] NomesDias =
        ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

    private readonly IExpedienteRepository _repository;

    public ExpedienteService(IExpedienteRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<ExpedienteDiaOutput>> ObterTodosAsync()
    {
        var itens = await _repository.ObterTodosAsync();
        return itens.Select(x => x.ParaOutput());
    }

    public async Task<IEnumerable<ExpedienteDiaOutput>> AtualizarAsync(AtualizarExpedienteInput input)
    {
        var diasInformados = new HashSet<int>();
        foreach (var dia in input.Dias)
        {
            if (dia.DiaSemana < 0 || dia.DiaSemana > 6)
                throw new RegraNegocioException("Dia da semana inválido.");

            if (!diasInformados.Add(dia.DiaSemana))
                throw new RegraNegocioException($"O dia {NomesDias[dia.DiaSemana]} foi informado em duplicidade.");

            if (dia.Ativo)
            {
                if (dia.HoraFim <= dia.HoraInicio)
                    throw new RegraNegocioException($"{NomesDias[dia.DiaSemana]}: o horário de término deve ser maior que o de início.");

                if (dia.PausaInicio.HasValue || dia.PausaFim.HasValue)
                {
                    if (!dia.PausaInicio.HasValue || !dia.PausaFim.HasValue)
                        throw new RegraNegocioException($"{NomesDias[dia.DiaSemana]}: informe início e fim da pausa, ou deixe ambos vazios.");

                    if (dia.PausaFim.Value <= dia.PausaInicio.Value)
                        throw new RegraNegocioException($"{NomesDias[dia.DiaSemana]}: o fim da pausa deve ser maior que o início.");

                    if (dia.PausaInicio.Value <= dia.HoraInicio || dia.PausaFim.Value >= dia.HoraFim)
                        throw new RegraNegocioException($"{NomesDias[dia.DiaSemana]}: a pausa deve estar dentro do horário de expediente.");
                }
            }
        }

        var existentes = (await _repository.ObterTodosParaEdicaoAsync()).ToDictionary(x => x.DiaSemana);
        var novos = new List<ExpedienteSemanal>();

        foreach (var dia in input.Dias)
        {
            var pausaInicio = dia.Ativo ? dia.PausaInicio : null;
            var pausaFim = dia.Ativo ? dia.PausaFim : null;

            if (existentes.TryGetValue(dia.DiaSemana, out var entidade))
            {
                entidade.Ativo = dia.Ativo;
                entidade.HoraInicio = dia.HoraInicio;
                entidade.HoraFim = dia.HoraFim;
                entidade.PausaInicio = pausaInicio;
                entidade.PausaFim = pausaFim;
            }
            else
            {
                novos.Add(new ExpedienteSemanal
                {
                    DiaSemana = dia.DiaSemana,
                    Ativo = dia.Ativo,
                    HoraInicio = dia.HoraInicio,
                    HoraFim = dia.HoraFim,
                    PausaInicio = pausaInicio,
                    PausaFim = pausaFim
                });
            }
        }

        await _repository.SalvarAlteracoesAsync(novos);
        return await ObterTodosAsync();
    }
}
