using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class AgendamentoConfiguration : IEntityTypeConfiguration<Agendamento>
{
    public void Configure(EntityTypeBuilder<Agendamento> builder)
    {
        builder.ToTable("Agendamentos", t =>
        {
            t.HasCheckConstraint("CK_Agendamentos_Intervalo", "\"DataHoraFim\" > \"DataHoraInicio\"");
        });

        builder.HasKey(x => x.Id);

        builder.Property(x => x.ObservacaoCliente).HasMaxLength(500);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(x => x.ValorTotalPrevisto).HasPrecision(10, 2);
        builder.Property(x => x.ValorTaxaPrevista).HasPrecision(10, 2);

        builder.HasIndex(x => new { x.DataHoraInicio, x.DataHoraFim });
        builder.HasIndex(x => new { x.Status, x.DataHoraInicio });
        builder.HasIndex(x => x.ClienteId);

        builder.HasOne(x => x.Cliente)
            .WithMany(u => u.Agendamentos)
            .HasForeignKey(x => x.ClienteId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
