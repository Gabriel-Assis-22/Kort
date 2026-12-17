using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class OfertaEncaixeConfiguration : IEntityTypeConfiguration<OfertaEncaixe>
{
    public void Configure(EntityTypeBuilder<OfertaEncaixe> builder)
    {
        builder.ToTable("OfertasEncaixe", t =>
        {
            t.HasCheckConstraint("CK_OfertasEncaixe_Intervalo", "\"NovoFimProposto\" > \"NovoInicioProposto\"");
        });

        builder.HasKey(x => x.Id);

        builder.Property(x => x.TokenResposta).IsRequired().HasMaxLength(128);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();

        builder.HasIndex(x => x.TokenResposta).IsUnique();
        builder.HasIndex(x => new { x.AgendamentoCanceladoId, x.Status });
        builder.HasIndex(x => new { x.Status, x.ExpiraEm });

        builder.HasOne(x => x.AgendamentoCancelado)
            .WithMany()
            .HasForeignKey(x => x.AgendamentoCanceladoId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.AgendamentoAlvo)
            .WithMany()
            .HasForeignKey(x => x.AgendamentoAlvoId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
