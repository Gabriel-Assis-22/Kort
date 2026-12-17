using System.Globalization;
using System.Text;

namespace Kort.Core.Utils;

/// <summary>
/// Gera payload de Pix Estático no padrão EMV / BR Code do Banco Central do Brasil,
/// com checksum CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF).
/// </summary>
public static class PixBrCodeGenerator
{
    public static string Gerar(
        string chavePix,
        string nomeRecebedor,
        string cidade,
        decimal valor,
        string? txid = null)
    {
        if (string.IsNullOrWhiteSpace(chavePix))
            throw new ArgumentException("Chave Pix é obrigatória.", nameof(chavePix));

        var chaveLimpa = chavePix.Trim();
        var nomeLimpo = NormalizarTextoEmv(nomeRecebedor, 25, "RECEBEDOR");
        var cidadeLimpa = NormalizarTextoEmv(cidade, 15, "BRASILIA");
        var txidLimpo = NormalizarTxid(txid);

        var contaMerchant = MontarTlv("00", "br.gov.bcb.pix") + MontarTlv("01", chaveLimpa);
        var dadosAdicionais = MontarTlv("05", txidLimpo);

        var sb = new StringBuilder();
        sb.Append(MontarTlv("00", "01"));          // Payload Format Indicator
        sb.Append(MontarTlv("26", contaMerchant)); // Merchant Account Information (Pix)
        sb.Append(MontarTlv("52", "0000"));        // Merchant Category Code
        sb.Append(MontarTlv("53", "986"));         // Moeda: BRL (ISO 4217)

        if (valor > 0)
            sb.Append(MontarTlv("54", valor.ToString("0.00", CultureInfo.InvariantCulture)));

        sb.Append(MontarTlv("58", "BR"));          // Country Code
        sb.Append(MontarTlv("59", nomeLimpo));     // Merchant Name
        sb.Append(MontarTlv("60", cidadeLimpa));   // Merchant City
        sb.Append(MontarTlv("62", dadosAdicionais));
        sb.Append("6304");                         // ID + tamanho do CRC16

        var payloadSemCrc = sb.ToString();
        var crc = CalcularCrc16Ccitt(payloadSemCrc);
        return $"{payloadSemCrc}{crc:X4}";
    }

    public static ushort CalcularCrc16Ccitt(string dados)
    {
        const ushort polinomio = 0x1021;
        ushort crc = 0xFFFF;
        var bytes = Encoding.UTF8.GetBytes(dados);

        foreach (var b in bytes)
        {
            crc ^= (ushort)(b << 8);
            for (var bit = 0; bit < 8; bit++)
            {
                if ((crc & 0x8000) != 0)
                    crc = (ushort)((crc << 1) ^ polinomio);
                else
                    crc <<= 1;
            }
        }

        return crc;
    }

    private static string MontarTlv(string id, string valor)
    {
        var tamanho = Encoding.UTF8.GetByteCount(valor);
        if (tamanho > 99)
            throw new InvalidOperationException($"Campo EMV {id} excede o limite máximo de 99 bytes.");

        return $"{id}{tamanho:D2}{valor}";
    }

    private static string NormalizarTextoEmv(string? texto, int tamanhoMaximo, string fallback)
    {
        if (string.IsNullOrWhiteSpace(texto))
            return fallback;

        var decomposto = texto.Trim().Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(decomposto.Length);

        foreach (var c in decomposto)
        {
            var categoria = CharUnicodeInfo.GetUnicodeCategory(c);
            if (categoria == UnicodeCategory.NonSpacingMark)
                continue;

            if (c >= 0x20 && c <= 0x7E)
                sb.Append(char.ToUpperInvariant(c));
        }

        var resultado = sb.ToString().Trim();
        if (string.IsNullOrEmpty(resultado))
            return fallback;

        return resultado.Length <= tamanhoMaximo ? resultado : resultado[..tamanhoMaximo].TrimEnd();
    }

    private static string NormalizarTxid(string? txid)
    {
        if (string.IsNullOrWhiteSpace(txid))
            return "***";

        var sb = new StringBuilder(txid.Length);
        foreach (var c in txid.Trim())
        {
            if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9'))
                sb.Append(c);
        }

        var limpo = sb.ToString();
        if (string.IsNullOrEmpty(limpo))
            return "***";

        return limpo.Length <= 25 ? limpo : limpo[..25];
    }
}
