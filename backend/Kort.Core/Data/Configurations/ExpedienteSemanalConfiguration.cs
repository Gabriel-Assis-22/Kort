using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class ExpedienteSemanalConfiguration : IEntityTypeConfiguration<ExpedienteSemanal>
{
    public void Configure(EntityTypeBuilder<ExpedienteSemanal> builder)
    {
        builder.ToTable("ExpedientesSemanais", t =>
        {
            t.HasCheckConstraint("CK_ExpedientesSemanais_DiaSemana", "\"DiaSemana\" >= 0 AND \"DiaSemana\" <= 6");
        });

        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.DiaSemana).IsUnique();
    }
}
