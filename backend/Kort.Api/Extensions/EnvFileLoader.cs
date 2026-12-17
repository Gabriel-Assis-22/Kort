namespace Kort.Api.Extensions;

public static class EnvFileLoader
{
    public static void CarregarSeExistir()
    {
        var diretorioAtual = Directory.GetCurrentDirectory();
        var caminhos = new[]
        {
            Path.Combine(diretorioAtual, ".env"),
            Path.Combine(diretorioAtual, "backend", ".env"),
            Path.GetFullPath(Path.Combine(diretorioAtual, "..", ".env"))
        };

        var arquivo = caminhos.FirstOrDefault(File.Exists);
        if (arquivo == null)
            return;

        foreach (var linhaBruta in File.ReadAllLines(arquivo))
        {
            var linha = linhaBruta.Trim();
            if (string.IsNullOrEmpty(linha) || linha.StartsWith('#'))
                continue;

            var indiceSeparador = linha.IndexOf('=');
            if (indiceSeparador <= 0)
                continue;

            var chave = linha[..indiceSeparador].Trim();
            var valor = linha[(indiceSeparador + 1)..].Trim().Trim('"');

            if (string.IsNullOrEmpty(Environment.GetEnvironmentVariable(chave)))
                Environment.SetEnvironmentVariable(chave, valor);
        }
    }
}
