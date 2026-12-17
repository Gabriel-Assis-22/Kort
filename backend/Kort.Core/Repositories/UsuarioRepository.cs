using Kort.Core.Data;
using Kort.Core.Entities;
using Kort.Core.Enums;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Repositories;

public class UsuarioRepository : IUsuarioRepository
{
    private readonly KortDbContext _context;

    public UsuarioRepository(KortDbContext context)
    {
        _context = context;
    }

    public async Task<Usuario?> ObterPorIdAsync(int id)
    {
        return await _context.Usuarios.FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task<Usuario?> ObterPorEmailAsync(string emailNormalizado)
    {
        return await _context.Usuarios.FirstOrDefaultAsync(x => x.Email == emailNormalizado);
    }

    public async Task<Usuario?> ObterPorTokenVerificacaoAsync(string tokenHash)
    {
        return await _context.Usuarios.FirstOrDefaultAsync(x => x.TokenVerificacaoEmail == tokenHash);
    }

    public async Task<Usuario?> ObterPorTokenRecuperacaoAsync(string tokenHash)
    {
        return await _context.Usuarios.FirstOrDefaultAsync(x => x.TokenRecuperacaoSenhaHash == tokenHash);
    }

    public Task<List<Usuario>> ObterBarbeirosAsync()
    {
        return _context.Usuarios
            .Where(x => x.Perfil == PerfilUsuario.Barbeiro)
            .ToListAsync();
    }

    public async Task<bool> EmailExisteAsync(string emailNormalizado)
    {
        return await _context.Usuarios.AnyAsync(x => x.Email == emailNormalizado);
    }

    public async Task<Usuario> AdicionarAsync(Usuario usuario)
    {
        _context.Usuarios.Add(usuario);
        await _context.SaveChangesAsync();
        return usuario;
    }

    public async Task AtualizarAsync(Usuario usuario)
    {
        _context.Usuarios.Update(usuario);
        await _context.SaveChangesAsync();
    }

    public async Task<RefreshToken?> ObterRefreshTokenPorHashAsync(string tokenHash)
    {
        return await _context.RefreshTokens
            .Include(x => x.Usuario)
            .FirstOrDefaultAsync(x => x.TokenHash == tokenHash);
    }

    public async Task AdicionarRefreshTokenAsync(RefreshToken refreshToken)
    {
        _context.RefreshTokens.Add(refreshToken);
        await _context.SaveChangesAsync();
    }

    public async Task AtualizarRefreshTokenAsync(RefreshToken refreshToken)
    {
        _context.RefreshTokens.Update(refreshToken);
        await _context.SaveChangesAsync();
    }

    public async Task RevogarTodosRefreshTokensAsync(int usuarioId, DateTime revogadoEm)
    {
        var ativos = await _context.RefreshTokens
            .Where(x => x.UsuarioId == usuarioId && x.RevogadoEm == null)
            .ToListAsync();

        if (ativos.Count == 0)
            return;

        foreach (var token in ativos)
            token.RevogadoEm = revogadoEm;

        await _context.SaveChangesAsync();
    }
}
