using Kort.Core.Entities;
using Kort.Core.Output;

namespace Kort.Core.Mappings;

public static class ConfiguracaoMapping
{
    public static ConfiguracaoPublicaOutput ParaPublicaOutput(this BarbeariaConfig entity)
    {
        return new ConfiguracaoPublicaOutput
        {
            Nome = entity.Nome,
            LogoUrl = entity.LogoUrl,
            CorBase60 = entity.CorBase60,
            CorSecundaria30 = entity.CorSecundaria30,
            CorDestaque10 = entity.CorDestaque10,
            EstiloSuperficie = entity.EstiloSuperficie.ToString(),
            TemaInicial = entity.TemaInicial.ToString(),
            AplicarTemaAosClientes = entity.AplicarTemaAosClientes,
            ExibirSobreposicaoImagens = entity.ExibirSobreposicaoImagens,
            ExibirArteBarbeiro = entity.ExibirArteBarbeiro,
            Endereco = entity.Endereco,
            TelefoneContato = entity.TelefoneContato,
            TaxaAgendamentoAtiva = entity.TaxaAgendamentoAtiva,
            TaxaTipo = entity.TaxaTipo.ToString(),
            TaxaValor = entity.TaxaValor,
            TaxaExpiracaoMinutos = entity.TaxaExpiracaoMinutos,
            HorasAntecedenciaCancelamento = entity.HorasAntecedenciaCancelamento,
            IntervaloGradeMinutos = entity.IntervaloGradeMinutos,
            FusoHorario = entity.FusoHorario
        };
    }

    public static ConfiguracaoAdminOutput ParaAdminOutput(this BarbeariaConfig entity)
    {
        return new ConfiguracaoAdminOutput
        {
            Id = entity.Id,
            Nome = entity.Nome,
            LogoUrl = entity.LogoUrl,
            CorBase60 = entity.CorBase60,
            CorSecundaria30 = entity.CorSecundaria30,
            CorDestaque10 = entity.CorDestaque10,
            EstiloSuperficie = entity.EstiloSuperficie.ToString(),
            TemaInicial = entity.TemaInicial.ToString(),
            AplicarTemaAosClientes = entity.AplicarTemaAosClientes,
            ExibirSobreposicaoImagens = entity.ExibirSobreposicaoImagens,
            ExibirArteBarbeiro = entity.ExibirArteBarbeiro,
            Endereco = entity.Endereco,
            TelefoneContato = entity.TelefoneContato,
            TaxaAgendamentoAtiva = entity.TaxaAgendamentoAtiva,
            TaxaTipo = entity.TaxaTipo.ToString(),
            TaxaValor = entity.TaxaValor,
            TaxaExpiracaoMinutos = entity.TaxaExpiracaoMinutos,
            HorasAntecedenciaCancelamento = entity.HorasAntecedenciaCancelamento,
            IntervaloGradeMinutos = entity.IntervaloGradeMinutos,
            FusoHorario = entity.FusoHorario,
            ChavePix = entity.ChavePix,
            PixNomeRecebedor = entity.PixNomeRecebedor,
            PixCidade = entity.PixCidade,
            WhatsAppAtivo = entity.WhatsAppAtivo,
            EmailNotificacoesAtivo = entity.EmailNotificacoesAtivo,
            MinutosAlertaPreAtendimento = entity.MinutosAlertaPreAtendimento,
            EncaixeExpiracaoMinutos = entity.EncaixeExpiracaoMinutos,
            TvYoutubeUrl = entity.TvYoutubeUrl,
            TvOverlayDuracaoSegundos = entity.TvOverlayDuracaoSegundos,
            TvSomAtivo = entity.TvSomAtivo,
            TvTokenAcesso = entity.TvTokenAcesso,
            AtualizadoEm = entity.AtualizadoEm
        };
    }
}
