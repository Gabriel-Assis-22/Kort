using Kort.Core.Entities;

namespace Kort.Core.Repositories;

public interface IConfiguracaoRepository
{
    Task<BarbeariaConfig?> ObterAsync();
    Task<BarbeariaConfig?> ObterParaEdicaoAsync();
    Task AtualizarAsync(BarbeariaConfig config);
}
