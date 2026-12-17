using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Kort.Core.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Kort.Core.Security;

public class JwtTokenService : IJwtTokenService
{
    private readonly IConfiguration _configuration;

    public JwtTokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public (string Token, DateTime ExpiraEm) GerarAccessToken(Usuario usuario)
    {
        var secret = _configuration["Jwt:Secret"];
        if (string.IsNullOrWhiteSpace(secret) || secret.Length < 32)
            throw new InvalidOperationException("Jwt__Secret deve estar configurada com pelo menos 32 caracteres.");

        var issuer = _configuration["Jwt:Issuer"] ?? "Kort";
        var audience = _configuration["Jwt:Audience"] ?? "Kort";
        var minutos = int.TryParse(_configuration["Jwt:AccessTokenMinutos"], out var m) && m > 0 ? m : 15;

        var agora = DateTime.UtcNow;
        var expiraEm = agora.AddMinutes(minutos);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
            new(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
            new(ClaimTypes.Name, usuario.Nome),
            new(ClaimTypes.Email, usuario.Email),
            new(ClaimTypes.Role, usuario.Perfil.ToString()),
            new("email_verificado", usuario.EmailVerificado ? "true" : "false"),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var chave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var credenciais = new SigningCredentials(chave, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            notBefore: agora,
            expires: expiraEm,
            signingCredentials: credenciais);

        return (new JwtSecurityTokenHandler().WriteToken(token), expiraEm);
    }

    public int ObterRefreshTokenDias()
    {
        return int.TryParse(_configuration["Jwt:RefreshTokenDias"], out var dias) && dias > 0 ? dias : 30;
    }
}
