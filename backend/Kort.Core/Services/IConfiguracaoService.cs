using Kort.Core.Output;

namespace Kort.Core.Services;

public interface IConfiguracaoService
{
    Task<ConfiguracaoPublicaOutput?> ObterPublicaAsync();
}
