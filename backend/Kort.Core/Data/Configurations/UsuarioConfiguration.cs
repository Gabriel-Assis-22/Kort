using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class UsuarioConfiguration : IEntityTypeConfiguration<Usuario>
{
    public void Configure(EntityTypeBuilder<Usuario> builder)
    {
        builder.ToTable("Usuarios");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Nome).IsRequired().HasMaxLength(150);
        builder.Property(x => x.TelefoneWhatsApp).IsRequired().HasMaxLength(30);
        builder.Property(x => x.Email).IsRequired().HasMaxLength(180);
        builder.Property(x => x.TokenVerificacaoEmail).HasMaxLength(128);
        builder.Property(x => x.TokenRecuperacaoSenhaHash).HasMaxLength(128);
        builder.Property(x => x.SenhaHash).IsRequired().HasMaxLength(200);
        builder.Property(x => x.Perfil).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.PushSubscriptionJson).HasColumnType("text");

        builder.HasIndex(x => x.Email).IsUnique();
        builder.HasIndex(x => x.TokenVerificacaoEmail);
        builder.HasIndex(x => x.TokenRecuperacaoSenhaHash);
    }
}
