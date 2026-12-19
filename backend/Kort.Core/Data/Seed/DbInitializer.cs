using Kort.Core.Entities;
using Kort.Core.Enums;
using Kort.Core.Security;
using Kort.Core.Utils;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Kort.Core.Data.Seed;

public static class DbInitializer
{
    public static async Task InicializarAsync(
        KortDbContext context,
        IConfiguration configuration,
        ILogger logger)
    {
        await context.Database.MigrateAsync();

        await GarantirConfiguracaoPadraoAsync(context, configuration, logger);
        await GarantirExpedientePadraoAsync(context);
        await GarantirBarbeiroInicialAsync(context, configuration, logger);
    }

    private static async Task GarantirConfiguracaoPadraoAsync(
        KortDbContext context,
        IConfiguration configuration,
        ILogger logger)
    {
        var existente = await context.BarbeariaConfigs.FirstOrDefaultAsync();
        if (existente != null)
        {
            if (!TokenGenerator.EhPinValido(existente.TvTokenAcesso))
            {
                existente.TvTokenAcesso = TokenGenerator.GerarPinNumerico(4);
                await context.SaveChangesAsync();
                logger.LogInformation(
                    "Token legado da TV convertido automaticamente para PIN de 4 dígitos: {Pin}",
                    existente.TvTokenAcesso);
            }
            return;
        }

        var fusoHorario = configuration["App:FusoHorario"];
        if (string.IsNullOrWhiteSpace(fusoHorario))
            fusoHorario = "America/Sao_Paulo";

        var config = new BarbeariaConfig
        {
            Nome = "Kort Barbearia",
            CorBase60 = "#161a1d",
            CorSecundaria30 = "#d3d3d3",
            CorDestaque10 = "#660708",
            EstiloSuperficie = EstiloSuperficie.Glass,
            TemaInicial = ModoTema.Escuro,
            AplicarTemaAosClientes = true,
            ExibirSobreposicaoImagens = true,
            ExibirArteBarbeiro = true,
            TaxaAgendamentoAtiva = false,
            TaxaTipo = TipoTaxa.Fixo,
            TaxaValor = 0m,
            TaxaExpiracaoMinutos = 30,
            HorasAntecedenciaCancelamento = 2,
            WhatsAppAtivo = false,
            EmailNotificacoesAtivo = true,
            MinutosAlertaPreAtendimento = 10,
            EncaixeExpiracaoMinutos = 30,
            IntervaloGradeMinutos = 15,
            FusoHorario = fusoHorario,
            TvOverlayDuracaoSegundos = 45,
            TvSomAtivo = true,
            TvTokenAcesso = TokenGenerator.GerarPinNumerico(4)
        };

        context.BarbeariaConfigs.Add(config);
        await context.SaveChangesAsync();
    }

    private static async Task GarantirExpedientePadraoAsync(KortDbContext context)
    {
        if (await context.ExpedientesSemanais.AnyAsync())
            return;

        var expedientes = new List<ExpedienteSemanal>();

        for (var dia = 0; dia <= 6; dia++)
        {
            var isDiaUtilOuSabado = dia >= 1 && dia <= 6;
            expedientes.Add(new ExpedienteSemanal
            {
                DiaSemana = dia,
                Ativo = isDiaUtilOuSabado,
                HoraInicio = new TimeOnly(9, 0),
                HoraFim = new TimeOnly(19, 0),
                PausaInicio = isDiaUtilOuSabado ? new TimeOnly(12, 0) : null,
                PausaFim = isDiaUtilOuSabado ? new TimeOnly(13, 0) : null
            });
        }

        context.ExpedientesSemanais.AddRange(expedientes);
        await context.SaveChangesAsync();
    }

    private static async Task GarantirBarbeiroInicialAsync(
        KortDbContext context,
        IConfiguration configuration,
        ILogger logger)
    {
        var jaExisteBarbeiro = await context.Usuarios.AnyAsync(u => u.Perfil == PerfilUsuario.Barbeiro);
        if (jaExisteBarbeiro)
            return;

        var email = configuration["SeedAdmin:Email"]?.Trim().ToLowerInvariant();
        var senha = configuration["SeedAdmin:Senha"];

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(senha))
        {
            logger.LogWarning(
                "Seed do barbeiro ignorado: configure SeedAdmin__Email e SeedAdmin__Senha no ambiente para criar o administrador inicial.");
            return;
        }

        var nome = configuration["SeedAdmin:Nome"]?.Trim();
        var telefone = configuration["SeedAdmin:Telefone"]?.Trim();

        var barbeiro = new Usuario
        {
            Nome = string.IsNullOrWhiteSpace(nome) ? "Barbeiro Administrador" : nome,
            TelefoneWhatsApp = string.IsNullOrWhiteSpace(telefone) ? string.Empty : telefone,
            Email = email,
            EmailVerificado = true,
            SenhaHash = PasswordHasher.GerarHash(senha),
            Perfil = PerfilUsuario.Barbeiro
        };

        context.Usuarios.Add(barbeiro);
        await context.SaveChangesAsync();
        logger.LogInformation("Conta inicial de barbeiro criada para o e-mail {Email}.", email);
    }
}
