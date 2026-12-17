namespace Kort.Core.Utils;

public static class FusoHorarioHelper
{
    public static TimeZoneInfo ObterTimeZone(string? id)
    {
        var candidatos = new[] { id, "America/Sao_Paulo", "E. South America Standard Time" };
        foreach (var candidato in candidatos)
        {
            if (!string.IsNullOrWhiteSpace(candidato) && TimeZoneInfo.TryFindSystemTimeZoneById(candidato.Trim(), out var tz))
                return tz;
        }

        return TimeZoneInfo.Utc;
    }

    public static DateTime ConverterLocalParaUtc(DateTime dataHoraLocal, TimeZoneInfo tz)
    {
        var semKind = DateTime.SpecifyKind(dataHoraLocal, DateTimeKind.Unspecified);
        if (tz.IsInvalidTime(semKind))
            semKind = semKind.AddHours(1);

        return TimeZoneInfo.ConvertTimeToUtc(semKind, tz);
    }

    public static DateTime ConverterUtcParaLocal(DateTime dataHoraUtc, TimeZoneInfo tz)
    {
        var utc = ValidacaoHelper.ParaUtc(dataHoraUtc);
        return TimeZoneInfo.ConvertTimeFromUtc(utc, tz);
    }

    public static (DateTime InicioUtc, DateTime FimUtc) ObterIntervaloDiaUtc(DateOnly dataLocal, TimeZoneInfo tz)
    {
        var inicioUtc = ConverterLocalParaUtc(dataLocal.ToDateTime(TimeOnly.MinValue), tz);
        var fimUtc = ConverterLocalParaUtc(dataLocal.AddDays(1).ToDateTime(TimeOnly.MinValue), tz);
        return (inicioUtc, fimUtc);
    }
}
