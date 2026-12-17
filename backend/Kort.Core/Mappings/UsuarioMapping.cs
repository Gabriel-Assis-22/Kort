using Kort.Core.Entities;
using Kort.Core.Output;

namespace Kort.Core.Mappings;

public static class UsuarioMapping
{
    public static UsuarioOutput ParaOutput(this Usuario entity)
    {
        return new UsuarioOutput
        {
            Id = entity.Id,
            Nome = entity.Nome,
            TelefoneWhatsApp = entity.TelefoneWhatsApp,
            Email = entity.Email,
            EmailVerificado = entity.EmailVerificado,
            Perfil = entity.Perfil.ToString()
        };
    }
}
