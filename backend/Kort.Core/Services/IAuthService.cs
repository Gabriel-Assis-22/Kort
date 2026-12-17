using Kort.Core.Input;
using Kort.Core.Output;

namespace Kort.Core.Services;

public interface IAuthService
{
    Task<AuthOutput> CadastrarClienteAsync(CadastroClienteInput input);
    Task<AuthOutput> LoginAsync(LoginInput input);
    Task<AuthOutput> RenovarTokenAsync(RefreshTokenInput input);
    Task LogoutAsync(RefreshTokenInput input);
    Task VerificarEmailAsync(VerificarEmailInput input);
    Task ReenviarVerificacaoAsync(ReenviarVerificacaoInput input);
    Task SolicitarRecuperacaoSenhaAsync(EsqueciSenhaInput input);
    Task RedefinirSenhaAsync(RedefinirSenhaInput input);
    Task<UsuarioOutput?> ObterUsuarioAtualAsync(int usuarioId);
}
