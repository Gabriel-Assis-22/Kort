import { Clock, Pencil, Plus, Scissors, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ImagemComSobreposicao } from '../../components/artes';
import { AdminLayout } from '../../layouts/AdminLayout';
import { extrairMensagemErro } from '../../services/api';
import { servicoService } from '../../services/servicoService';
import type { Servico, ServicoInput } from '../../types/catalogo';
import { formatarDuracao, formatarMoeda } from '../../utils/formatadores';

const FORM_INICIAL: ServicoInput = {
  nome: '',
  descricao: null,
  preco: 0,
  duracaoMinutos: 30,
  imagemUrl: null,
  ativo: true,
};

export function ServicosPage() {
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [formAberto, setFormAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<ServicoInput>(FORM_INICIAL);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    setCarregando(true);
    try {
      setServicos(await servicoService.obterTodos());
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível carregar os serviços.'));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregar();
  }, []);

  function abrirNovo() {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setErro(null);
    setFormAberto(true);
  }

  function abrirEdicao(item: Servico) {
    setEditandoId(item.id);
    setForm({
      nome: item.nome,
      descricao: item.descricao,
      preco: item.preco,
      duracaoMinutos: item.duracaoMinutos,
      imagemUrl: item.imagemUrl,
      ativo: item.ativo,
    });
    setErro(null);
    setFormAberto(true);
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setMensagem(null);
    setSalvando(true);
    try {
      if (editandoId) {
        await servicoService.atualizar(editandoId, form);
        setMensagem('Serviço atualizado com sucesso.');
      } else {
        await servicoService.adicionar(form);
        setMensagem('Serviço criado com sucesso.');
      }
      setFormAberto(false);
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível salvar o serviço.'));
    } finally {
      setSalvando(false);
    }
  }

  async function aoExcluir(item: Servico) {
    if (!window.confirm(`Deseja excluir "${item.nome}"? (Se houver agendamentos, ele será apenas inativado.)`)) {
      return;
    }
    setErro(null);
    setMensagem(null);
    try {
      const resp = await servicoService.excluir(item.id);
      setMensagem(resp.mensagem);
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível excluir o serviço.'));
    }
  }

  return (
    <AdminLayout
      titulo="Serviços"
      subtitulo="Cadastre cortes, barba e combos com preço, duração e foto externa."
      acaoDireita={
        <button
          type="button"
          onClick={abrirNovo}
          className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Novo serviço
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
                {editandoId ? 'Editar serviço' : 'Novo serviço'}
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

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Nome
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="Corte Degradê"
                  className="kort-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    Preço (R$)
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    value={form.preco}
                    onChange={(e) => setForm({ ...form, preco: Number(e.target.value) })}
                    className="kort-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    Duração (min)
                  </label>
                  <input
                    type="number"
                    required
                    min="5"
                    max="480"
                    step="5"
                    value={form.duracaoMinutos}
                    onChange={(e) => setForm({ ...form, duracaoMinutos: Number(e.target.value) })}
                    className="kort-input"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Descrição (opcional)
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={form.descricao ?? ''}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value || null })}
                  placeholder="Detalhe o que está incluso no serviço"
                  className="kort-input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  URL da foto (opcional)
                </label>
                <input
                  type="url"
                  maxLength={500}
                  value={form.imagemUrl ?? ''}
                  onChange={(e) => setForm({ ...form, imagemUrl: e.target.value || null })}
                  placeholder="https://exemplo.com/corte.jpg"
                  className="kort-input"
                />
              </div>

              <div className="flex items-end">
                <label className="kort-card-suave flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={form.ativo}
                    onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                    className="h-4 w-4 accent-[var(--cor-destaque)]"
                  />
                  <span style={{ color: 'var(--cor-texto)' }}>Visível para clientes</span>
                </label>
              </div>
            </div>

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
                {salvando ? 'Salvando...' : 'Salvar serviço'}
              </button>
            </div>
          </form>
        )}

        {carregando ? (
          <div className="kort-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Carregando serviços...
          </div>
        ) : servicos.length === 0 ? (
          <div className="kort-card rounded-2xl p-10 text-center">
            <Scissors className="mx-auto h-8 w-8 opacity-50" style={{ color: 'var(--cor-texto-suave)' }} />
            <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
              Nenhum serviço cadastrado ainda.
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
              Clique em <strong>Novo serviço</strong> para montar o catálogo da barbearia.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {servicos.map((item) => (
              <article
                key={item.id}
                className="kort-card flex flex-col overflow-hidden rounded-2xl"
                style={{ opacity: item.ativo ? 1 : 0.65 }}
              >
                {item.imagemUrl && (
                  <ImagemComSobreposicao
                    src={item.imagemUrl}
                    alt={item.nome}
                    variante="card"
                    className="h-36 w-full"
                  />
                )}
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                        {item.nome}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          item.ativo ? 'bg-emerald-500/15 text-emerald-500' : 'bg-neutral-500/15 text-neutral-400'
                        }`}
                      >
                        {item.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    {item.descricao && (
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
                        {item.descricao}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--cor-borda)' }}>
                    <div>
                      <p className="text-base font-bold" style={{ color: 'var(--cor-texto)' }}>
                        {formatarMoeda(item.preco)}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                        <Clock className="h-3 w-3" />
                        {formatarDuracao(item.duracaoMinutos)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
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
                        title="Excluir / Inativar"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
