using Kort.Core.Entities;
using Kort.Core.Input;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;

namespace Kort.Core.Services;

public interface IServicoService
{
    Task<IEnumerable<ServicoOutput>> ObterTodosAsync();
    Task<IEnumerable<ServicoOutput>> ObterPublicosAsync();
    Task<ServicoOutput?> ObterPorIdAsync(int id);
    Task<int> AdicionarAsync(ServicoInput input);
    Task<bool> AtualizarAsync(int id, ServicoInput input);
    Task<ResultadoExclusaoServicoOutput> ExcluirAsync(int id);
}

public class ServicoService : IServicoService
{
    private readonly IServicoRepository _repository;

    public ServicoService(IServicoRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<ServicoOutput>> ObterTodosAsync()
    {
        var itens = await _repository.ObterTodosAsync();
        return itens.Select(x => x.ParaOutput());
    }

    public async Task<IEnumerable<ServicoOutput>> ObterPublicosAsync()
    {
        var itens = await _repository.ObterAtivosAsync();
        return itens.Select(x => x.ParaOutput());
    }

    public async Task<ServicoOutput?> ObterPorIdAsync(int id)
    {
        var item = await _repository.ObterPorIdAsync(id);
        return item?.ParaOutput();
    }

    public async Task<int> AdicionarAsync(ServicoInput input)
    {
        var servico = new Servico
        {
            Nome = input.Nome.Trim(),
            Descricao = string.IsNullOrWhiteSpace(input.Descricao) ? null : input.Descricao.Trim(),
            Preco = input.Preco,
            DuracaoMinutos = input.DuracaoMinutos,
            ImagemUrl = ValidacaoHelper.NormalizarUrlOpcional(input.ImagemUrl, "URL da imagem do serviço"),
            Ativo = input.Ativo
        };

        await _repository.AdicionarAsync(servico);
        return servico.Id;
    }

    public async Task<bool> AtualizarAsync(int id, ServicoInput input)
    {
        var servico = await _repository.ObterPorIdAsync(id);
        if (servico == null)
            return false;

        servico.Nome = input.Nome.Trim();
        servico.Descricao = string.IsNullOrWhiteSpace(input.Descricao) ? null : input.Descricao.Trim();
        servico.Preco = input.Preco;
        servico.DuracaoMinutos = input.DuracaoMinutos;
        servico.ImagemUrl = ValidacaoHelper.NormalizarUrlOpcional(input.ImagemUrl, "URL da imagem do serviço");
        servico.Ativo = input.Ativo;

        await _repository.AtualizarAsync(servico);
        return true;
    }

    public async Task<ResultadoExclusaoServicoOutput> ExcluirAsync(int id)
    {
        var servico = await _repository.ObterPorIdAsync(id);
        if (servico == null)
            return new ResultadoExclusaoServicoOutput { Encontrado = false, Mensagem = "Serviço não encontrado." };

        var possuiAgendamentos = await _repository.PossuiAgendamentosAsync(id);
        if (possuiAgendamentos)
        {
            servico.Ativo = false;
            await _repository.AtualizarAsync(servico);
            return new ResultadoExclusaoServicoOutput
            {
                Encontrado = true,
                Inativado = true,
                Mensagem = "Este serviço possui agendamentos vinculados e foi inativado para preservar o histórico."
            };
        }

        await _repository.ExcluirAsync(servico);
        return new ResultadoExclusaoServicoOutput
        {
            Encontrado = true,
            ExcluidoFisicamente = true,
            Mensagem = "Serviço excluído com sucesso."
        };
    }
}
