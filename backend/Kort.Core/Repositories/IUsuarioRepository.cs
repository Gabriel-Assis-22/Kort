using Kort.Core.Entities;

namespace Kort.Core.Repositories;

public interface IUsuarioRepository
{
    Task<Usuario?> ObterPorIdAsync(int id);
    Task<Usuario?> ObterPorEmailAsync(string emailNormalizado);
    Task<Usuario?> ObterPorTokenVerificacaoAsync(string tokenHash);
    Task<Usuario?> ObterPorTokenRecuperacaoAsync(string tokenHash);
    Task<List<Usuario>> ObterBarbeirosAsync();
    Task<bool> EmailExisteAsync(string emailNormalizado);
    Task<Usuario> AdicionarAsync(Usuario usuario);
    Task AtualizarAsync(Usuario usuario);

    Task<RefreshToken?> ObterRefreshTokenPorHashAsync(string tokenHash);
    Task AdicionarRefreshTokenAsync(RefreshToken refreshToken);
    Task AtualizarRefreshTokenAsync(RefreshToken refreshToken);
    Task RevogarTodosRefreshTokensAsync(int usuarioId, DateTime revogadoEm);
}
