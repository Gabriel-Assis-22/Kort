using Kort.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kort.Core.Data;

public class KortDbContext : DbContext
{
    public KortDbContext(DbContextOptions<KortDbContext> options) : base(options)
    {
    }

    public DbSet<BarbeariaConfig> BarbeariaConfigs => Set<BarbeariaConfig>();
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Servico> Servicos => Set<Servico>();
    public DbSet<BannerPromocional> BannersPromocionais => Set<BannerPromocional>();
    public DbSet<ExpedienteSemanal> ExpedientesSemanais => Set<ExpedienteSemanal>();
    public DbSet<BloqueioHorario> BloqueiosHorario => Set<BloqueioHorario>();
    public DbSet<Agendamento> Agendamentos => Set<Agendamento>();
    public DbSet<AgendamentoServico> AgendamentoServicos => Set<AgendamentoServico>();
    public DbSet<LancamentoFinanceiro> LancamentosFinanceiros => Set<LancamentoFinanceiro>();
    public DbSet<OfertaEncaixe> OfertasEncaixe => Set<OfertaEncaixe>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(KortDbContext).Assembly);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        AtualizarCamposAuditoria();
        return base.SaveChangesAsync(cancellationToken);
    }

    public override int SaveChanges()
    {
        AtualizarCamposAuditoria();
        return base.SaveChanges();
    }

    private void AtualizarCamposAuditoria()
    {
        var agora = DateTime.UtcNow;

        foreach (var entry in ChangeTracker.Entries<EntidadeBase>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CriadoEm = agora;
                entry.Entity.AtualizadoEm = agora;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Property(x => x.CriadoEm).IsModified = false;
                entry.Entity.AtualizadoEm = agora;
            }
        }
    }
}
