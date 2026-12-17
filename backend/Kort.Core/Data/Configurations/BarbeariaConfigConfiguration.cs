using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class BarbeariaConfigConfiguration : IEntityTypeConfiguration<BarbeariaConfig>
{
    public void Configure(EntityTypeBuilder<BarbeariaConfig> builder)
    {
        builder.ToTable("BarbeariaConfigs");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Nome).IsRequired().HasMaxLength(120);
        builder.Property(x => x.LogoUrl).HasMaxLength(500);
        builder.Property(x => x.CorBase60).IsRequired().HasMaxLength(20);
        builder.Property(x => x.CorSecundaria30).IsRequired().HasMaxLength(20);
        builder.Property(x => x.CorDestaque10).IsRequired().HasMaxLength(20);
        builder.Property(x => x.EstiloSuperficie).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.TemaInicial).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.Endereco).HasMaxLength(300);
        builder.Property(x => x.TelefoneContato).HasMaxLength(30);

        builder.Property(x => x.TaxaTipo).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(x => x.TaxaValor).HasPrecision(10, 2);
        builder.Property(x => x.ChavePix).HasMaxLength(140);
        builder.Property(x => x.PixNomeRecebedor).HasMaxLength(25);
        builder.Property(x => x.PixCidade).HasMaxLength(15);

        builder.Property(x => x.FusoHorario).IsRequired().HasMaxLength(60);
        builder.Property(x => x.TvYoutubeUrl).HasMaxLength(500);
        builder.Property(x => x.TvTokenAcesso).IsRequired().HasMaxLength(128);
    }
}
