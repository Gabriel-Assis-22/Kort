using Kort.Core.Entities;

namespace Kort.Core.Security;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiraEm) GerarAccessToken(Usuario usuario);
    int ObterRefreshTokenDias();
}
