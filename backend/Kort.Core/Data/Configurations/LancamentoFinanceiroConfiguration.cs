using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class LancamentoFinanceiroConfiguration : IEntityTypeConfiguration<LancamentoFinanceiro>
{
    public void Configure(EntityTypeBuilder<LancamentoFinanceiro> builder)
    {
        builder.ToTable("LancamentosFinanceiros");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ValorPrevisto).HasPrecision(10, 2);
        builder.Property(x => x.ValorTaxaPaga).HasPrecision(10, 2);
        builder.Property(x => x.ValorFinalPago).HasPrecision(10, 2);
        builder.Property(x => x.StatusPagamento).HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(x => x.FormaPagamento).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.PixBrCodeCopiaECola).HasMaxLength(1000);
        builder.Property(x => x.Observacao).HasMaxLength(500);

        builder.HasIndex(x => x.AgendamentoId).IsUnique();
        builder.HasIndex(x => new { x.StatusPagamento, x.DataBaixa });

        builder.HasOne(x => x.Agendamento)
            .WithOne(a => a.LancamentoFinanceiro)
            .HasForeignKey<LancamentoFinanceiro>(x => x.AgendamentoId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
