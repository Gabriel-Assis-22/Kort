using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class AgendamentoServicoConfiguration : IEntityTypeConfiguration<AgendamentoServico>
{
    public void Configure(EntityTypeBuilder<AgendamentoServico> builder)
    {
        builder.ToTable("AgendamentoServicos");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.NomeCongelado).IsRequired().HasMaxLength(120);
        builder.Property(x => x.PrecoCongelado).HasPrecision(10, 2);

        builder.HasIndex(x => x.AgendamentoId);
        builder.HasIndex(x => x.ServicoId);

        builder.HasOne(x => x.Agendamento)
            .WithMany(a => a.Servicos)
            .HasForeignKey(x => x.AgendamentoId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Servico)
            .WithMany(s => s.AgendamentoServicos)
            .HasForeignKey(x => x.ServicoId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
