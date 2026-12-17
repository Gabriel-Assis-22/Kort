using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class ServicoConfiguration : IEntityTypeConfiguration<Servico>
{
    public void Configure(EntityTypeBuilder<Servico> builder)
    {
        builder.ToTable("Servicos");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Nome).IsRequired().HasMaxLength(120);
        builder.Property(x => x.Descricao).HasMaxLength(500);
        builder.Property(x => x.Preco).HasPrecision(10, 2);
        builder.Property(x => x.ImagemUrl).HasMaxLength(500);

        builder.HasIndex(x => x.Ativo);
    }
}
