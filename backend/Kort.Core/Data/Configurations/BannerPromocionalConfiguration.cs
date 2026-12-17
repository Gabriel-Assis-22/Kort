using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Kort.Core.Data.Configurations;

public class BannerPromocionalConfiguration : IEntityTypeConfiguration<BannerPromocional>
{
    public void Configure(EntityTypeBuilder<BannerPromocional> builder)
    {
        builder.ToTable("BannersPromocionais");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Titulo).IsRequired().HasMaxLength(150);
        builder.Property(x => x.ImagemUrl).IsRequired().HasMaxLength(500);

        builder.HasIndex(x => new { x.Ativo, x.Ordem });
    }
}
