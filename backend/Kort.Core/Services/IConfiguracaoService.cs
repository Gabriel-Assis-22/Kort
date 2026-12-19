using Kort.Core.Input;
using Kort.Core.Output;

namespace Kort.Core.Services;

public interface IConfiguracaoService
{
    Task<ConfiguracaoPublicaOutput?> ObterPublicaAsync();
    Task<ConfiguracaoAdminOutput?> ObterAdminAsync();
    Task<ConfiguracaoAdminOutput> AtualizarAsync(ConfiguracaoInput input);
    Task<string> RotacionarTvTokenAsync(string? novoPin = null);
}
