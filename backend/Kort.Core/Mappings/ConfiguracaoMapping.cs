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
            CorPrimaria = entity.CorPrimaria,
            CorSecundaria = entity.CorSecundaria,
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
}
