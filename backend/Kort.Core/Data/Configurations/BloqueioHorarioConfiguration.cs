using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class BloqueioHorarioConfiguration : IEntityTypeConfiguration<BloqueioHorario>
{
    public void Configure(EntityTypeBuilder<BloqueioHorario> builder)
    {
        builder.ToTable("BloqueiosHorario", t =>
        {
            t.HasCheckConstraint("CK_BloqueiosHorario_Intervalo", "\"DataHoraFim\" > \"DataHoraInicio\"");
        });

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Motivo).HasMaxLength(250);

        builder.HasIndex(x => new { x.DataHoraInicio, x.DataHoraFim });
    }
}
