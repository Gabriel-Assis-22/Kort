using Kort.Core.Entities;
using Kort.Core.Output;

namespace Kort.Core.Mappings;

public static class CatalogoMapping
{
    public static BannerOutput ParaOutput(this BannerPromocional entity) => new()
    {
        Id = entity.Id,
        Titulo = entity.Titulo,
        ImagemUrl = entity.ImagemUrl,
        Ordem = entity.Ordem,
        Ativo = entity.Ativo,
        ValidoAte = entity.ValidoAte,
        CriadoEm = entity.CriadoEm,
        AtualizadoEm = entity.AtualizadoEm
    };

    public static ServicoOutput ParaOutput(this Servico entity) => new()
    {
        Id = entity.Id,
        Nome = entity.Nome,
        Descricao = entity.Descricao,
        Preco = entity.Preco,
        DuracaoMinutos = entity.DuracaoMinutos,
        ImagemUrl = entity.ImagemUrl,
        Ativo = entity.Ativo,
        CriadoEm = entity.CriadoEm,
        AtualizadoEm = entity.AtualizadoEm
    };

    public static ExpedienteDiaOutput ParaOutput(this ExpedienteSemanal entity) => new()
    {
        Id = entity.Id,
        DiaSemana = entity.DiaSemana,
        Ativo = entity.Ativo,
        HoraInicio = entity.HoraInicio,
        HoraFim = entity.HoraFim,
        PausaInicio = entity.PausaInicio,
        PausaFim = entity.PausaFim
    };

    public static BloqueioHorarioOutput ParaOutput(this BloqueioHorario entity) => new()
    {
        Id = entity.Id,
        DataHoraInicio = entity.DataHoraInicio,
        DataHoraFim = entity.DataHoraFim,
        Motivo = entity.Motivo,
        CriadoEm = entity.CriadoEm
    };
}
