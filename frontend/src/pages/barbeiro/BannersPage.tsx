import { Image, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ImagemComSobreposicao } from '../../components/artes';
import { AdminLayout } from '../../layouts/AdminLayout';
import { extrairMensagemErro } from '../../services/api';
import { bannerService } from '../../services/bannerService';
import type { BannerInput, BannerPromocional } from '../../types/catalogo';
import { formatarDataHoraLocal, paraInputDateTimeLocal } from '../../utils/formatadores';

interface BannerFormState {
  titulo: string;
  imagemUrl: string;
  ordem: number;
  ativo: boolean;
  validoAteLocal: string;
}

const FORM_INICIAL: BannerFormState = {
  titulo: '',
  imagemUrl: '',
  ordem: 0,
  ativo: true,
  validoAteLocal: '',
};

export function BannersPage() {
  const [banners, setBanners] = useState<BannerPromocional[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [formAberto, setFormAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<BannerFormState>(FORM_INICIAL);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    setCarregando(true);
    try {
      setBanners(await bannerService.obterTodos());
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível carregar os banners.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregar();
  }, []);

  function abrirNovo() {
    setEditandoId(null);
    setForm({ ...FORM_INICIAL, ordem: banners.length + 1 });
    setErro(null);
    setFormAberto(true);
  }

  function abrirEdicao(item: BannerPromocional) {
    setEditandoId(item.id);
    setForm({
      titulo: item.titulo,
      imagemUrl: item.imagemUrl,
      ordem: item.ordem,
      ativo: item.ativo,
      validoAteLocal: paraInputDateTimeLocal(item.validoAte),
    });
    setErro(null);
    setFormAberto(true);
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setMensagem(null);
    setSalvando(true);

    const payload: BannerInput = {
      titulo: form.titulo,
      imagemUrl: form.imagemUrl,
      ordem: form.ordem,
      ativo: form.ativo,
      validoAte: form.validoAteLocal ? new Date(form.validoAteLocal).toISOString() : null,
    };

    try {
      if (editandoId) {
        await bannerService.atualizar(editandoId, payload);
        setMensagem('Banner atualizado com sucesso.');
      } else {
        await bannerService.adicionar(payload);
        setMensagem('Banner criado com sucesso.');
      }
      setFormAberto(false);
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível salvar o banner.'));
    } finally {
      setSalvando(false);
    }
  }

  async function aoExcluir(item: BannerPromocional) {
    if (!window.confirm(`Deseja excluir o banner "${item.titulo}"?`)) return;
    setErro(null);
    setMensagem(null);
    try {
      await bannerService.excluir(item.id);
      setMensagem('Banner excluído com sucesso.');
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível excluir o banner.'));
    }
  }

  return (
    <AdminLayout
      titulo="Banners Promocionais"
      subtitulo="Gerencie o carrossel de destaques exibido na tela inicial do cliente."
      acaoDireita={
        <button
          type="button"
          onClick={abrirNovo}
          className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Novo banner
        </button>
      }
    >
      <div className="space-y-5">
        {mensagem && (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
            {mensagem}
          </div>
        )}
        {erro && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {erro}
          </div>
        )}

        {formAberto && (
          <form onSubmit={aoSalvar} className="kort-card space-y-4 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                {editandoId ? 'Editar banner' : 'Novo banner'}
              </h2>
              <button
                type="button"
                onClick={() => setFormAberto(false)}
                className="kort-btn-contorno flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
                aria-label="Fechar formulário"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Título
                </label>
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Combo Corte + Barba às quintas"
                  className="kort-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  URL da imagem
                </label>
                <input
                  type="url"
                  required
                  maxLength={500}
                  value={form.imagemUrl}
                  onChange={(e) => setForm({ ...form, imagemUrl: e.target.value })}
                  placeholder="https://exemplo.com/banner.jpg"
                  className="kort-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Ordem de exibição
                </label>
                <input
                  type="number"
                  value={form.ordem}
                  onChange={(e) => setForm({ ...form, ordem: Number(e.target.value) })}
                  className="kort-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Válido até (opcional)
                </label>
                <input
                  type="datetime-local"
                  value={form.validoAteLocal}
                  onChange={(e) => setForm({ ...form, validoAteLocal: e.target.value })}
                  className="kort-input"
                />
              </div>
            </div>

            <label className="kort-card-suave inline-flex cursor-pointer items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                className="h-4 w-4 accent-[var(--cor-destaque)]"
              />
              <span style={{ color: 'var(--cor-texto)' }}>Banner ativo</span>
            </label>

            {form.imagemUrl && (
              <ImagemComSobreposicao
                src={form.imagemUrl}
                alt={form.titulo || 'Prévia do banner'}
                variante="banner"
                className="h-40 w-full rounded-xl"
              >
                <div className="flex h-full items-end p-4">
                  <p className="font-display text-lg font-bold text-white uppercase">{form.titulo}</p>
                </div>
              </ImagemComSobreposicao>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFormAberto(false)}
                className="kort-btn-contorno cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvando}
                className="kort-btn-destaque cursor-pointer rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60"
              >
                {salvando ? 'Salvando...' : 'Salvar banner'}
              </button>
            </div>
          </form>
        )}

        {carregando ? (
          <div className="kort-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Carregando banners...
          </div>
        ) : banners.length === 0 ? (
          <div className="kort-card rounded-2xl p-10 text-center">
            <Image className="mx-auto h-8 w-8 opacity-50" style={{ color: 'var(--cor-texto-suave)' }} />
            <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
              Nenhum banner cadastrado.
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
              O carrossel aparece automaticamente na vitrine quando houver ao menos um banner ativo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {banners.map((item) => {
              const expirado = Boolean(item.validoAte && new Date(item.validoAte) < new Date());
              return (
                <article key={item.id} className="kort-card overflow-hidden rounded-2xl">
                  <ImagemComSobreposicao
                    src={item.imagemUrl}
                    alt={item.titulo}
                    variante="banner"
                    className="h-40 w-full"
                  >
                    <div className="flex h-full items-start justify-between p-3">
                      <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        Ordem #{item.ordem}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          !item.ativo
                            ? 'bg-neutral-800/80 text-neutral-300'
                            : expirado
                              ? 'bg-amber-600/90 text-white'
                              : 'bg-emerald-600/90 text-white'
                        }`}
                      >
                        {!item.ativo ? 'Inativo' : expirado ? 'Expirado' : 'Ativo'}
                      </span>
                    </div>
                  </ImagemComSobreposicao>

                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold" style={{ color: 'var(--cor-texto)' }}>
                        {item.titulo}
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                        {item.validoAte ? `Válido até ${formatarDataHoraLocal(item.validoAte)}` : 'Sem data de validade'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(item)}
                        className="kort-btn-contorno flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
                        title="Editar"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void aoExcluir(item)}
                        className="kort-btn-contorno flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-400"
                        title="Excluir"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
