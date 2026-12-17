using System.Security.Cryptography;
using System.Text;

namespace Kort.Core.Utils;

public static class TokenGenerator
{
    public static string GerarTokenSeguro(int quantidadeBytes = 32)
    {
        var bytes = RandomNumberGenerator.GetBytes(quantidadeBytes);
        return Convert.ToBase64String(bytes)
            .Replace("+", "-")
            .Replace("/", "_")
            .TrimEnd('=');
    }

    public static string GerarHashSha256(string valor)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(valor));
        return Convert.ToHexStringLower(bytes);
    }
}
