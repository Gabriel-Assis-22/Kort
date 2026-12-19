using Kort.Core.Enums;
using Kort.Core.Exceptions;
using Kort.Core.Input;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;

namespace Kort.Core.Services;

public class ConfiguracaoService : IConfiguracaoService
{
    private readonly IConfiguracaoRepository _repository;
    private readonly ITvService _tvService;

    public ConfiguracaoService(IConfiguracaoRepository repository, ITvService tvService)
    {
        _repository = repository;
        _tvService = tvService;
    }

    public async Task<ConfiguracaoPublicaOutput?> ObterPublicaAsync()
    {
        var config = await _repository.ObterAsync();
        return config?.ParaPublicaOutput();
    }

    public async Task<ConfiguracaoAdminOutput?> ObterAdminAsync()
    {
        var config = await _repository.ObterAsync();
        return config?.ParaAdminOutput();
    }

    public async Task<ConfiguracaoAdminOutput> AtualizarAsync(ConfiguracaoInput input)
    {
        var config = await _repository.ObterParaEdicaoAsync()
            ?? throw new NaoEncontradoException("Configuração da barbearia não encontrada.");

        if (!Enum.IsDefined(input.EstiloSuperficie))
            throw new RegraNegocioException("Estilo de superfície inválido.");

        if (!Enum.IsDefined(input.TemaInicial))
            throw new RegraNegocioException("Tema inicial inválido.");

        if (!Enum.IsDefined(input.TaxaTipo))
            throw new RegraNegocioException("Tipo de taxa inválido.");

        if (input.TaxaTipo == TipoTaxa.Percentual && input.TaxaValor > 100)
            throw new RegraNegocioException("A taxa percentual não pode ultrapassar 100%.");

        if (input.TaxaAgendamentoAtiva && input.TaxaValor <= 0)
            throw new RegraNegocioException("Informe um valor maior que zero para ativar a taxa de agendamento.");

        if (input.TaxaAgendamentoAtiva &&
            (string.IsNullOrWhiteSpace(input.ChavePix) ||
             string.IsNullOrWhiteSpace(input.PixNomeRecebedor) ||
             string.IsNullOrWhiteSpace(input.PixCidade)))
        {
            throw new RegraNegocioException("Preencha Chave Pix, Nome do Recebedor e Cidade para ativar a taxa.");
        }

        var fuso = input.FusoHorario.Trim();
        if (!TimeZoneInfo.TryFindSystemTimeZoneById(fuso, out _))
            throw new RegraNegocioException("Fuso horário inválido. Exemplo: America/Sao_Paulo.");

        config.Nome = input.Nome.Trim();
        config.LogoUrl = ValidacaoHelper.NormalizarUrlOpcional(input.LogoUrl, "URL da logo");
        config.CorBase60 = ValidacaoHelper.NormalizarHexObrigatorio(input.CorBase60, "Cor base (60%)");
        config.CorSecundaria30 = ValidacaoHelper.NormalizarHexObrigatorio(input.CorSecundaria30, "Cor secundária (30%)");
        config.CorDestaque10 = ValidacaoHelper.NormalizarHexObrigatorio(input.CorDestaque10, "Cor de destaque (10%)");
        config.EstiloSuperficie = input.EstiloSuperficie;
        config.TemaInicial = input.TemaInicial;
        config.AplicarTemaAosClientes = input.AplicarTemaAosClientes;
        config.ExibirSobreposicaoImagens = input.ExibirSobreposicaoImagens;
        config.ExibirArteBarbeiro = input.ExibirArteBarbeiro;
        config.Endereco = string.IsNullOrWhiteSpace(input.Endereco) ? null : input.Endereco.Trim();
        config.TelefoneContato = string.IsNullOrWhiteSpace(input.TelefoneContato) ? null : input.TelefoneContato.Trim();

        config.TaxaAgendamentoAtiva = input.TaxaAgendamentoAtiva;
        config.TaxaTipo = input.TaxaTipo;
        config.TaxaValor = input.TaxaValor;
        config.TaxaExpiracaoMinutos = input.TaxaExpiracaoMinutos;
        config.HorasAntecedenciaCancelamento = input.HorasAntecedenciaCancelamento;

        config.ChavePix = string.IsNullOrWhiteSpace(input.ChavePix) ? null : input.ChavePix.Trim();
        config.PixNomeRecebedor = string.IsNullOrWhiteSpace(input.PixNomeRecebedor) ? null : input.PixNomeRecebedor.Trim();
        config.PixCidade = string.IsNullOrWhiteSpace(input.PixCidade) ? null : input.PixCidade.Trim();

        config.WhatsAppAtivo = input.WhatsAppAtivo;
        config.EmailNotificacoesAtivo = input.EmailNotificacoesAtivo;
        config.MinutosAlertaPreAtendimento = input.MinutosAlertaPreAtendimento;
        config.EncaixeExpiracaoMinutos = input.EncaixeExpiracaoMinutos;
        config.IntervaloGradeMinutos = input.IntervaloGradeMinutos;
        config.FusoHorario = fuso;

        config.TvYoutubeUrl = string.IsNullOrWhiteSpace(input.TvYoutubeUrl) ? null : input.TvYoutubeUrl.Trim();
        config.TvOverlayDuracaoSegundos = input.TvOverlayDuracaoSegundos;
        config.TvSomAtivo = input.TvSomAtivo;

        await _repository.AtualizarAsync(config);
        await _tvService.NotificarConfiguracaoAtualizadaAsync();
        return config.ParaAdminOutput();
    }

    public async Task<string> RotacionarTvTokenAsync(string? novoPin = null)
    {
        var config = await _repository.ObterParaEdicaoAsync()
            ?? throw new NaoEncontradoException("Configuração da barbearia não encontrada.");

        string pinFinal;
        if (string.IsNullOrWhiteSpace(novoPin))
        {
            pinFinal = TokenGenerator.GerarPinNumerico(4);
        }
        else
        {
            var limpo = novoPin.Trim();
            if (!TokenGenerator.EhPinValido(limpo))
                throw new RegraNegocioException("O PIN da TV deve conter exatamente 4 dígitos numéricos.");
            pinFinal = limpo;
        }

        config.TvTokenAcesso = pinFinal;
        await _repository.AtualizarAsync(config);
        await _tvService.NotificarTokenRevogadoAsync();
        return config.TvTokenAcesso;
    }
}
