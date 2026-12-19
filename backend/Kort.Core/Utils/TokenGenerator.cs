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

    public static string GerarPinNumerico(int digitos = 4)
    {
        var max = (int)Math.Pow(10, digitos);
        return RandomNumberGenerator.GetInt32(0, max).ToString($"D{digitos}");
    }

    public static bool EhPinValido(string? valor, int digitos = 4)
    {
        if (string.IsNullOrEmpty(valor) || valor.Length != digitos)
            return false;

        foreach (var c in valor)
        {
            if (!char.IsAsciiDigit(c))
                return false;
        }

        return true;
    }
}
