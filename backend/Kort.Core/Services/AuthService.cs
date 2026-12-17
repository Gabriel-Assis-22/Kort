using Kort.Core.Entities;
using Kort.Core.Enums;
using Kort.Core.Exceptions;
using Kort.Core.Input;
using Kort.Core.Integrations.Email;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Security;
using Kort.Core.Utils;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Kort.Core.Services;

public class AuthService : IAuthService
{
    private static readonly TimeSpan ValidadeVerificacaoEmail = TimeSpan.FromHours(24);
    private static readonly TimeSpan ValidadeRecuperacaoSenha = TimeSpan.FromMinutes(30);
    private static readonly TimeSpan CooldownEnvioEmail = TimeSpan.FromMinutes(2);

    private readonly IUsuarioRepository _usuarioRepository;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly IEmailService _emailService;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        IUsuarioRepository usuarioRepository,
        IJwtTokenService jwtTokenService,
        IEmailService emailService,
        IConfiguration configuration,
        ILogger<AuthService> logger)
    {
        _usuarioRepository = usuarioRepository;
        _jwtTokenService = jwtTokenService;
        _emailService = emailService;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<AuthOutput> CadastrarClienteAsync(CadastroClienteInput input)
    {
        var emailNormalizado = NormalizarEmail(input.Email);
        if (await _usuarioRepository.EmailExisteAsync(emailNormalizado))
            throw new ConflitoException("Já existe uma conta cadastrada com este e-mail.");

        var tokenPuro = TokenGenerator.GerarTokenSeguro(32);
        var usuario = new Usuario
        {
            Nome = input.Nome.Trim(),
            TelefoneWhatsApp = input.TelefoneWhatsApp.Trim(),
            Email = emailNormalizado,
            EmailVerificado = false,
            TokenVerificacaoEmail = TokenGenerator.GerarHashSha256(tokenPuro),
            TokenVerificacaoExpiraEm = DateTime.UtcNow.Add(ValidadeVerificacaoEmail),
            SenhaHash = PasswordHasher.GerarHash(input.Senha),
            Perfil = PerfilUsuario.Cliente
        };

        await _usuarioRepository.AdicionarAsync(usuario);

        var linkConfirmacao = $"{ObterUrlFrontend()}/verificar-email?token={Uri.EscapeDataString(tokenPuro)}";
        try
        {
            await _emailService.EnviarVerificacaoEmailAsync(usuario.Email, usuario.Nome, linkConfirmacao);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Falha ao enviar e-mail inicial de verificação para {Email}.", usuario.Email);
        }

        return await EmitirSessaoAsync(usuario);
    }

    public async Task<AuthOutput> LoginAsync(LoginInput input)
    {
        var emailNormalizado = NormalizarEmail(input.Email);
        var usuario = await _usuarioRepository.ObterPorEmailAsync(emailNormalizado);

        if (usuario == null || !PasswordHasher.Verificar(input.Senha, usuario.SenhaHash))
            throw new NaoAutorizadoException("E-mail ou senha inválidos.");

        return await EmitirSessaoAsync(usuario);
    }

    public async Task<AuthOutput> RenovarTokenAsync(RefreshTokenInput input)
    {
        var hash = TokenGenerator.GerarHashSha256(input.RefreshToken.Trim());
        var registro = await _usuarioRepository.ObterRefreshTokenPorHashAsync(hash);
        var agora = DateTime.UtcNow;

        if (registro == null)
            throw new NaoAutorizadoException("Sessão inválida. Faça login novamente.");

        if (registro.RevogadoEm.HasValue)
        {
            // Detecção de reutilização de refresh token já rotacionado: encerra todas as sessões ativas.
            await _usuarioRepository.RevogarTodosRefreshTokensAsync(registro.UsuarioId, agora);
            throw new NaoAutorizadoException("Sessão expirada ou revogada. Faça login novamente.");
        }

        if (registro.ExpiraEm <= agora)
            throw new NaoAutorizadoException("Sessão expirada. Faça login novamente.");

        registro.RevogadoEm = agora;
        await _usuarioRepository.AtualizarRefreshTokenAsync(registro);

        return await EmitirSessaoAsync(registro.Usuario);
    }

    public async Task LogoutAsync(RefreshTokenInput input)
    {
        var hash = TokenGenerator.GerarHashSha256(input.RefreshToken.Trim());
        var registro = await _usuarioRepository.ObterRefreshTokenPorHashAsync(hash);

        if (registro == null || registro.RevogadoEm.HasValue)
            return;

        registro.RevogadoEm = DateTime.UtcNow;
        await _usuarioRepository.AtualizarRefreshTokenAsync(registro);
    }

    public async Task VerificarEmailAsync(VerificarEmailInput input)
    {
        var hash = TokenGenerator.GerarHashSha256(input.Token.Trim());
        var usuario = await _usuarioRepository.ObterPorTokenVerificacaoAsync(hash);

        if (usuario == null || !usuario.TokenVerificacaoExpiraEm.HasValue || usuario.TokenVerificacaoExpiraEm.Value <= DateTime.UtcNow)
            throw new RegraNegocioException("Link de verificação inválido ou expirado.");

        usuario.EmailVerificado = true;
        usuario.TokenVerificacaoEmail = null;
        usuario.TokenVerificacaoExpiraEm = null;

        await _usuarioRepository.AtualizarAsync(usuario);
    }

    public async Task ReenviarVerificacaoAsync(ReenviarVerificacaoInput input)
    {
        var emailNormalizado = NormalizarEmail(input.Email);
        var usuario = await _usuarioRepository.ObterPorEmailAsync(emailNormalizado);

        if (usuario == null || usuario.EmailVerificado)
            return;

        var agora = DateTime.UtcNow;
        if (EstaEmCooldown(usuario.TokenVerificacaoExpiraEm, ValidadeVerificacaoEmail, agora))
            throw new RegraNegocioException("Aguarde 2 minutos antes de solicitar um novo e-mail de verificação.");

        var tokenPuro = TokenGenerator.GerarTokenSeguro(32);
        usuario.TokenVerificacaoEmail = TokenGenerator.GerarHashSha256(tokenPuro);
        usuario.TokenVerificacaoExpiraEm = agora.Add(ValidadeVerificacaoEmail);
        await _usuarioRepository.AtualizarAsync(usuario);

        var linkConfirmacao = $"{ObterUrlFrontend()}/verificar-email?token={Uri.EscapeDataString(tokenPuro)}";
        await _emailService.EnviarVerificacaoEmailAsync(usuario.Email, usuario.Nome, linkConfirmacao);
    }

    public async Task SolicitarRecuperacaoSenhaAsync(EsqueciSenhaInput input)
    {
        var emailNormalizado = NormalizarEmail(input.Email);
        var usuario = await _usuarioRepository.ObterPorEmailAsync(emailNormalizado);

        if (usuario == null)
            return;

        var agora = DateTime.UtcNow;
        if (EstaEmCooldown(usuario.TokenRecuperacaoSenhaExpiraEm, ValidadeRecuperacaoSenha, agora))
            return;

        var tokenPuro = TokenGenerator.GerarTokenSeguro(32);
        usuario.TokenRecuperacaoSenhaHash = TokenGenerator.GerarHashSha256(tokenPuro);
        usuario.TokenRecuperacaoSenhaExpiraEm = agora.Add(ValidadeRecuperacaoSenha);
        await _usuarioRepository.AtualizarAsync(usuario);

        var linkRedefinicao = $"{ObterUrlFrontend()}/redefinir-senha?token={Uri.EscapeDataString(tokenPuro)}";
        try
        {
            await _emailService.EnviarRecuperacaoSenhaAsync(usuario.Email, usuario.Nome, linkRedefinicao);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Falha ao enviar e-mail de recuperação de senha para {Email}.", usuario.Email);
        }
    }

    public async Task RedefinirSenhaAsync(RedefinirSenhaInput input)
    {
        var hash = TokenGenerator.GerarHashSha256(input.Token.Trim());
        var usuario = await _usuarioRepository.ObterPorTokenRecuperacaoAsync(hash);
        var agora = DateTime.UtcNow;

        if (usuario == null || !usuario.TokenRecuperacaoSenhaExpiraEm.HasValue || usuario.TokenRecuperacaoSenhaExpiraEm.Value <= agora)
            throw new RegraNegocioException("Link de redefinição inválido ou expirado.");

        usuario.SenhaHash = PasswordHasher.GerarHash(input.NovaSenha);
        usuario.EmailVerificado = true;
        usuario.TokenVerificacaoEmail = null;
        usuario.TokenVerificacaoExpiraEm = null;
        usuario.TokenRecuperacaoSenhaHash = null;
        usuario.TokenRecuperacaoSenhaExpiraEm = null;

        await _usuarioRepository.AtualizarAsync(usuario);
        await _usuarioRepository.RevogarTodosRefreshTokensAsync(usuario.Id, agora);
    }

    public async Task<UsuarioOutput?> ObterUsuarioAtualAsync(int usuarioId)
    {
        var usuario = await _usuarioRepository.ObterPorIdAsync(usuarioId);
        return usuario?.ParaOutput();
    }

    private async Task<AuthOutput> EmitirSessaoAsync(Usuario usuario)
    {
        var (accessToken, accessExpiraEm) = _jwtTokenService.GerarAccessToken(usuario);
        var refreshTokenPuro = TokenGenerator.GerarTokenSeguro(48);
        var refreshExpiraEm = DateTime.UtcNow.AddDays(_jwtTokenService.ObterRefreshTokenDias());

        var refreshToken = new RefreshToken
        {
            UsuarioId = usuario.Id,
            TokenHash = TokenGenerator.GerarHashSha256(refreshTokenPuro),
            ExpiraEm = refreshExpiraEm
        };

        await _usuarioRepository.AdicionarRefreshTokenAsync(refreshToken);

        return new AuthOutput
        {
            AccessToken = accessToken,
            AccessTokenExpiraEm = accessExpiraEm,
            RefreshToken = refreshTokenPuro,
            RefreshTokenExpiraEm = refreshExpiraEm,
            Usuario = usuario.ParaOutput()
        };
    }

    private static bool EstaEmCooldown(DateTime? expiraEm, TimeSpan validadeTotal, DateTime agora)
    {
        if (!expiraEm.HasValue)
            return false;

        var emitidoEm = expiraEm.Value.Subtract(validadeTotal);
        return agora.Subtract(emitidoEm) < CooldownEnvioEmail;
    }

    private static string NormalizarEmail(string email) => email.Trim().ToLowerInvariant();

    private string ObterUrlFrontend()
    {
        var origem = _configuration["App:FrontendUrl"] ?? "http://localhost:5173";
        return origem.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)[0].TrimEnd('/');
    }
}
