using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;

namespace Kort.Core.Services;

public class ConfiguracaoService : IConfiguracaoService
{
    private readonly IConfiguracaoRepository _repository;

    public ConfiguracaoService(IConfiguracaoRepository repository)
    {
        _repository = repository;
    }

    public async Task<ConfiguracaoPublicaOutput?> ObterPublicaAsync()
    {
        var config = await _repository.ObterAsync();
        return config?.ParaPublicaOutput();
    }
}
