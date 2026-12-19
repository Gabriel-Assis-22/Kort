using System.Text.RegularExpressions;
using Kort.Core.Exceptions;

namespace Kort.Core.Utils;

public static partial class ValidacaoHelper
{
    [GeneratedRegex("^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")]
    private static partial Regex RegexHex();

    [GeneratedRegex(@"^https?://drive\.google\.com/file/d/([a-zA-Z0-9_-]+)", RegexOptions.IgnoreCase)]
    private static partial Regex RegexDriveFile();

    [GeneratedRegex(@"^https?://drive\.google\.com/(?:open|uc)\?.*?\bid=([a-zA-Z0-9_-]+)", RegexOptions.IgnoreCase)]
    private static partial Regex RegexDriveQuery();

    public static string? NormalizarUrlOpcional(string? url, string nomeCampo)
    {
        if (string.IsNullOrWhiteSpace(url))
            return null;

        var limpa = url.Trim();
        if (!EhUrlSegura(limpa))
            throw new RegraNegocioException($"{nomeCampo} deve iniciar com http://, https:// ou /.");

        return ConverterLinkGoogleDriveSeNecessario(limpa);
    }

    public static string NormalizarUrlObrigatoria(string url, string nomeCampo)
    {
        var limpa = (url ?? string.Empty).Trim();
        if (string.IsNullOrEmpty(limpa) || !EhUrlSegura(limpa))
            throw new RegraNegocioException($"{nomeCampo} é obrigatório e deve iniciar com http://, https:// ou /.");

        return ConverterLinkGoogleDriveSeNecessario(limpa);
    }

    public static string NormalizarHexObrigatorio(string cor, string nomeCampo)
    {
        var limpa = (cor ?? string.Empty).Trim();
        if (!limpa.StartsWith('#'))
            limpa = $"#{limpa}";

        if (!RegexHex().IsMatch(limpa))
            throw new RegraNegocioException($"{nomeCampo} deve ser um código hexadecimal válido (ex: #161a1d).");

        if (limpa.Length == 4)
            return $"#{limpa[1]}{limpa[1]}{limpa[2]}{limpa[2]}{limpa[3]}{limpa[3]}".ToLowerInvariant();

        return limpa.ToLowerInvariant();
    }

    public static DateTime ParaUtc(DateTime dataHora)
    {
        return dataHora.Kind switch
        {
            DateTimeKind.Utc => dataHora,
            DateTimeKind.Local => dataHora.ToUniversalTime(),
            _ => DateTime.SpecifyKind(dataHora, DateTimeKind.Utc)
        };
    }

    public static DateTime? ParaUtc(DateTime? dataHora) => dataHora.HasValue ? ParaUtc(dataHora.Value) : null;

    private static string ConverterLinkGoogleDriveSeNecessario(string url)
    {
        var matchFile = RegexDriveFile().Match(url);
        if (matchFile.Success)
            return $"https://drive.google.com/thumbnail?id={matchFile.Groups[1].Value}&sz=w1600";

        var matchQuery = RegexDriveQuery().Match(url);
        if (matchQuery.Success)
            return $"https://drive.google.com/thumbnail?id={matchQuery.Groups[1].Value}&sz=w1600";

        return url;
    }

    private static bool EhUrlSegura(string url)
    {
        if (url.StartsWith('/') && !url.StartsWith("//"))
            return true;

        return Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
    }
}
