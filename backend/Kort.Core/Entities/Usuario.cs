using Kort.Core.Enums;

namespace Kort.Core.Entities;

public class Usuario : EntidadeBase
{
    public string Nome { get; set; } = string.Empty;
    public string TelefoneWhatsApp { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool EmailVerificado { get; set; }
    public string? TokenVerificacaoEmail { get; set; }
    public DateTime? TokenVerificacaoExpiraEm { get; set; }
    public string? TokenRecuperacaoSenhaHash { get; set; }
    public DateTime? TokenRecuperacaoSenhaExpiraEm { get; set; }
    public string SenhaHash { get; set; } = string.Empty;
    public PerfilUsuario Perfil { get; set; } = PerfilUsuario.Cliente;

    // Armazena um array JSON de assinaturas Web Push para suportar multiplos dispositivos do barbeiro.
    public string? PushSubscriptionJson { get; set; }

    public ICollection<Agendamento> Agendamentos { get; set; } = new List<Agendamento>();
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}
