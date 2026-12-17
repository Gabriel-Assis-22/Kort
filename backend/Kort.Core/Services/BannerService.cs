using Kort.Core.Entities;
using Kort.Core.Input;
using Kort.Core.Mappings;
using Kort.Core.Output;
using Kort.Core.Repositories;
using Kort.Core.Utils;

namespace Kort.Core.Services;

public interface IBannerService
{
    Task<IEnumerable<BannerOutput>> ObterTodosAsync();
    Task<IEnumerable<BannerOutput>> ObterPublicosAsync();
    Task<BannerOutput?> ObterPorIdAsync(int id);
    Task<int> AdicionarAsync(BannerInput input);
    Task<bool> AtualizarAsync(int id, BannerInput input);
    Task<bool> ExcluirAsync(int id);
}

public class BannerService : IBannerService
{
    private readonly IBannerRepository _repository;

    public BannerService(IBannerRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<BannerOutput>> ObterTodosAsync()
    {
        var itens = await _repository.ObterTodosAsync();
        return itens.Select(x => x.ParaOutput());
    }

    public async Task<IEnumerable<BannerOutput>> ObterPublicosAsync()
    {
        var itens = await _repository.ObterPublicosAsync(DateTime.UtcNow);
        return itens.Select(x => x.ParaOutput());
    }

    public async Task<BannerOutput?> ObterPorIdAsync(int id)
    {
        var item = await _repository.ObterPorIdAsync(id);
        return item?.ParaOutput();
    }

    public async Task<int> AdicionarAsync(BannerInput input)
    {
        var banner = new BannerPromocional
        {
            Titulo = input.Titulo.Trim(),
            ImagemUrl = ValidacaoHelper.NormalizarUrlObrigatoria(input.ImagemUrl, "URL da imagem do banner"),
            Ordem = input.Ordem,
            Ativo = input.Ativo,
            ValidoAte = ValidacaoHelper.ParaUtc(input.ValidoAte)
        };

        await _repository.AdicionarAsync(banner);
        return banner.Id;
    }

    public async Task<bool> AtualizarAsync(int id, BannerInput input)
    {
        var banner = await _repository.ObterPorIdAsync(id);
        if (banner == null)
            return false;

        banner.Titulo = input.Titulo.Trim();
        banner.ImagemUrl = ValidacaoHelper.NormalizarUrlObrigatoria(input.ImagemUrl, "URL da imagem do banner");
        banner.Ordem = input.Ordem;
        banner.Ativo = input.Ativo;
        banner.ValidoAte = ValidacaoHelper.ParaUtc(input.ValidoAte);

        await _repository.AtualizarAsync(banner);
        return true;
    }

    public async Task<bool> ExcluirAsync(int id)
    {
        var banner = await _repository.ObterPorIdAsync(id);
        if (banner == null)
            return false;

        await _repository.ExcluirAsync(banner);
        return true;
    }
}
