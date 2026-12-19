import { Bell, Check, Copy, CreditCard, Palette, RefreshCw, Save, Store, Tv } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { EditorTema603010 } from '../../components/barbeiro/EditorTema603010';
import { useTema } from '../../hooks/useTema';
import { AdminLayout } from '../../layouts/AdminLayout';
import { extrairMensagemErro } from '../../services/api';
import { configuracaoService } from '../../services/configuracaoService';
import { normalizarUrlImagem } from '../../utils/imagemUrl';
import type { ConfiguracaoAdmin, ConfiguracaoInput } from '../../types/configuracao';
import { ehHexValido } from '../../utils/coresTema';

type AbaConfig = 'tema' | 'identidade' | 'pix' | 'agenda' | 'tv';

const ABAS: Array<{ id: AbaConfig; label: string; icon: typeof Palette }> = [
  { id: 'tema', label: 'Tema 60-30-10', icon: Palette },
  { id: 'identidade', label: 'Identidade', icon: Store },
  { id: 'pix', label: 'Taxa & Pix', icon: CreditCard },
  { id: 'agenda', label: 'Agenda & Canais', icon: Bell },
  { id: 'tv', label: 'Modo TV', icon: Tv },
];

function paraInput(dados: ConfiguracaoAdmin): ConfiguracaoInput {
  return {
    nome: dados.nome,
    logoUrl: dados.logoUrl,
    corBase60: dados.corBase60,
    corSecundaria30: dados.corSecundaria30,
    corDestaque10: dados.corDestaque10,
    estiloSuperficie: dados.estiloSuperficie,
    temaInicial: dados.temaInicial,
    aplicarTemaAosClientes: dados.aplicarTemaAosClientes,
    exibirSobreposicaoImagens: dados.exibirSobreposicaoImagens,
    exibirArteBarbeiro: dados.exibirArteBarbeiro,
    endereco: dados.endereco,
    telefoneContato: dados.telefoneContato,
    taxaAgendamentoAtiva: dados.taxaAgendamentoAtiva,
    taxaTipo: dados.taxaTipo,
    taxaValor: dados.taxaValor,
    taxaExpiracaoMinutos: dados.taxaExpiracaoMinutos,
    horasAntecedenciaCancelamento: dados.horasAntecedenciaCancelamento,
    chavePix: dados.chavePix,
    pixNomeRecebedor: dados.pixNomeRecebedor,
    pixCidade: dados.pixCidade,
    whatsAppAtivo: dados.whatsAppAtivo,
    emailNotificacoesAtivo: dados.emailNotificacoesAtivo,
    minutosAlertaPreAtendimento: dados.minutosAlertaPreAtendimento,
    encaixeExpiracaoMinutos: dados.encaixeExpiracaoMinutos,
    intervaloGradeMinutos: dados.intervaloGradeMinutos,
    fusoHorario: dados.fusoHorario,
    tvYoutubeUrl: dados.tvYoutubeUrl,
    tvOverlayDuracaoSegundos: dados.tvOverlayDuracaoSegundos,
    tvSomAtivo: dados.tvSomAtivo,
  };
}

export function ConfiguracoesPage() {
  const { definirPreviewTema, recarregar } = useTema();

  const [aba, setAba] = useState<AbaConfig>('tema');
  const [original, setOriginal] = useState<ConfiguracaoAdmin | null>(null);
  const [form, setForm] = useState<ConfiguracaoInput | null>(null);
  const [tvToken, setTvToken] = useState('');
  const [tvPinInput, setTvPinInput] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [rotacionando, setRotacionando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const carregar = async () => {
      setCarregando(true);
      try {
        const dados = await configuracaoService.obterAdmin();
        setOriginal(dados);
        setForm(paraInput(dados));
        setTvToken(dados.tvTokenAcesso);
        setTvPinInput(dados.tvTokenAcesso.replace(/\D/g, '').slice(0, 4));
      } catch (err) {
        setErro(extrairMensagemErro(err, 'Não foi possível carregar as configurações.'));
      } finally {
        setCarregando(false);
      }
    };

    void carregar();
    return () => definirPreviewTema(null);
  }, [definirPreviewTema]);

  function atualizarForm(parcial: Partial<ConfiguracaoInput>) {
    setForm((atual) => {
      if (!atual) return atual;
      const proximo = { ...atual, ...parcial };

      definirPreviewTema({
        corBase60: ehHexValido(proximo.corBase60) ? proximo.corBase60 : undefined,
        corSecundaria30: ehHexValido(proximo.corSecundaria30) ? proximo.corSecundaria30 : undefined,
        corDestaque10: ehHexValido(proximo.corDestaque10) ? proximo.corDestaque10 : undefined,
        estiloSuperficie: proximo.estiloSuperficie,
        exibirSobreposicaoImagens: proximo.exibirSobreposicaoImagens,
        exibirArteBarbeiro: proximo.exibirArteBarbeiro,
      });

      return proximo;
    });
    setSucesso(null);
  }

  const possuiAlteracoesVisuais = Boolean(
    form &&
      original &&
      (form.corBase60.toLowerCase() !== original.corBase60.toLowerCase() ||
        form.corSecundaria30.toLowerCase() !== original.corSecundaria30.toLowerCase() ||
        form.corDestaque10.toLowerCase() !== original.corDestaque10.toLowerCase() ||
        form.estiloSuperficie !== original.estiloSuperficie ||
        form.temaInicial !== original.temaInicial ||
        form.aplicarTemaAosClientes !== original.aplicarTemaAosClientes ||
        form.exibirSobreposicaoImagens !== original.exibirSobreposicaoImagens ||
        form.exibirArteBarbeiro !== original.exibirArteBarbeiro),
  );

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    if (!form) return;

    setErro(null);
    setSucesso(null);
    setSalvando(true);
    try {
      const salvo = await configuracaoService.atualizar(form);
      setOriginal(salvo);
      setForm(paraInput(salvo));
      setTvToken(salvo.tvTokenAcesso);
      setTvPinInput(salvo.tvTokenAcesso.replace(/\D/g, '').slice(0, 4));
      definirPreviewTema(null);
      await recarregar();
      setSucesso('Configurações salvas e aplicadas com sucesso.');
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível salvar as configurações.'));
    } finally {
      setSalvando(false);
    }
  }

  async function aoSalvarPinTv() {
    const pinLimpo = tvPinInput.replace(/\D/g, '');
    if (pinLimpo.length !== 4) {
      setErro('Informe um PIN com exatamente 4 dígitos numéricos.');
      return;
    }
    if (pinLimpo === tvToken) return;
    if (!window.confirm('Alterar o PIN desconectará qualquer TV atualmente conectada. Deseja continuar?')) {
      return;
    }
    setRotacionando(true);
    setErro(null);
    try {
      const resp = await configuracaoService.rotacionarTvToken(pinLimpo);
      setTvToken(resp.tvTokenAcesso);
      setTvPinInput(resp.tvTokenAcesso);
      setSucesso(resp.mensagem);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível salvar o novo PIN.'));
    } finally {
      setRotacionando(false);
    }
  }

  async function aoRotacionarToken() {
    if (!window.confirm('Gerar um novo PIN aleatório desconectará qualquer TV atualmente conectada. Deseja continuar?')) {
      return;
    }
    setRotacionando(true);
    setErro(null);
    try {
      const resp = await configuracaoService.rotacionarTvToken();
      setTvToken(resp.tvTokenAcesso);
      setTvPinInput(resp.tvTokenAcesso);
      setSucesso(resp.mensagem);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível gerar um novo PIN.'));
    } finally {
      setRotacionando(false);
    }
  }

  async function aoCopiarUrlTv() {
    const url = `${window.location.origin}/tv`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      setErro('Não foi possível copiar automaticamente. Copie o link manualmente.');
    }
  }

  return (
    <AdminLayout
      titulo="Configurações & Tema"
      subtitulo="Personalize cores 60-30-10, identidade, taxa Pix, canais de aviso e Modo TV."
    >
      {carregando || !form ? (
        <div className="kort-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
          Carregando configurações...
        </div>
      ) : (
        <form onSubmit={aoSalvar} className="space-y-6">
          {sucesso && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
              {sucesso}
            </div>
          )}

          {erro && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {erro}
            </div>
          )}

          <div className="kort-card flex gap-1.5 overflow-x-auto rounded-2xl p-1.5">
            {ABAS.map(({ id, label, icon: Icon }) => {
              const ativa = aba === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAba(id)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition"
                  style={
                    ativa
                      ? { backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }
                      : { color: 'var(--cor-texto-suave)' }
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="kort-card rounded-2xl p-6">
            {aba === 'tema' && (
              <EditorTema603010
                form={form}
                onChange={atualizarForm}
                possuiAlteracoesVisuais={possuiAlteracoesVisuais}
              />
            )}

            {aba === 'identidade' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    Nome da barbearia
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={form.nome}
                    onChange={(e) => atualizarForm({ nome: e.target.value })}
                    className="kort-input"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    Telefone / WhatsApp de contato
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={form.telefoneContato ?? ''}
                    onChange={(e) => atualizarForm({ telefoneContato: e.target.value || null })}
                    placeholder="(11) 99999-9999"
                    className="kort-input"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    URL da logo (opcional — link externo)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="url"
                      maxLength={500}
                      value={form.logoUrl ?? ''}
                      onChange={(e) => atualizarForm({ logoUrl: e.target.value || null })}
                      placeholder="https://exemplo.com/logo.png"
                      className="kort-input"
                    />
                    {form.logoUrl && (
                      <img
                        src={normalizarUrlImagem(form.logoUrl)}
                        alt="Prévia logo"
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        style={{ border: '1px solid var(--cor-borda-forte)' }}
                      />
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    Endereço
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={form.endereco ?? ''}
                    onChange={(e) => atualizarForm({ endereco: e.target.value || null })}
                    placeholder="Rua Exemplo, 123 — Centro"
                    className="kort-input"
                  />
                </div>
              </div>
            )}

            {aba === 'pix' && (
              <div className="space-y-5">
                <label className="kort-card-suave flex cursor-pointer items-start gap-3 rounded-xl p-4">
                  <input
                    type="checkbox"
                    checked={form.taxaAgendamentoAtiva}
                    onChange={(e) => atualizarForm({ taxaAgendamentoAtiva: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-[var(--cor-destaque)]"
                  />
                  <span className="text-xs">
                    <strong className="block text-sm" style={{ color: 'var(--cor-texto)' }}>
                      Ativar taxa de agendamento (sinal anti-falta)
                    </strong>
                    <span style={{ color: 'var(--cor-texto-suave)' }}>
                      Quando ativa, novos agendamentos geram Pix Estático BR Code e ficam como <em>AguardandoTaxa</em> até sua confirmação.
                    </span>
                  </span>
                </label>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Tipo de cálculo
                    </label>
                    <select
                      value={form.taxaTipo}
                      onChange={(e) => atualizarForm({ taxaTipo: e.target.value as 'Fixo' | 'Percentual' })}
                      className="kort-input"
                    >
                      <option value="Fixo">Valor fixo (R$)</option>
                      <option value="Percentual">Percentual (%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Valor da taxa
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max={form.taxaTipo === 'Percentual' ? 100 : 100000}
                      value={form.taxaValor}
                      onChange={(e) => atualizarForm({ taxaValor: Number(e.target.value) })}
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Expiração (min)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="1440"
                      value={form.taxaExpiracaoMinutos}
                      onChange={(e) => atualizarForm({ taxaExpiracaoMinutos: Number(e.target.value) })}
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Cancelamento grátis (h)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="168"
                      value={form.horasAntecedenciaCancelamento}
                      onChange={(e) => atualizarForm({ horasAntecedenciaCancelamento: Number(e.target.value) })}
                      className="kort-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Chave Pix
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={form.chavePix ?? ''}
                      onChange={(e) => atualizarForm({ chavePix: e.target.value || null })}
                      placeholder="CPF, CNPJ, e-mail, telefone ou aleatória"
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Nome do recebedor (máx. 25)
                    </label>
                    <input
                      type="text"
                      maxLength={25}
                      value={form.pixNomeRecebedor ?? ''}
                      onChange={(e) => atualizarForm({ pixNomeRecebedor: e.target.value || null })}
                      placeholder="KORT BARBEARIA"
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Cidade (máx. 15)
                    </label>
                    <input
                      type="text"
                      maxLength={15}
                      value={form.pixCidade ?? ''}
                      onChange={(e) => atualizarForm({ pixCidade: e.target.value || null })}
                      placeholder="SAO PAULO"
                      className="kort-input"
                    />
                  </div>
                </div>
              </div>
            )}

            {aba === 'agenda' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Intervalo da grade (min)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="120"
                      value={form.intervaloGradeMinutos}
                      onChange={(e) => atualizarForm({ intervaloGradeMinutos: Number(e.target.value) })}
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Alerta pré-atendimento (min)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="1440"
                      value={form.minutosAlertaPreAtendimento}
                      onChange={(e) => atualizarForm({ minutosAlertaPreAtendimento: Number(e.target.value) })}
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Expiração do encaixe (min)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="1440"
                      value={form.encaixeExpiracaoMinutos}
                      onChange={(e) => atualizarForm({ encaixeExpiracaoMinutos: Number(e.target.value) })}
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Fuso horário (IANA)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={form.fusoHorario}
                      onChange={(e) => atualizarForm({ fusoHorario: e.target.value })}
                      placeholder="America/Sao_Paulo"
                      className="kort-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <label className="kort-card-suave flex cursor-pointer items-start gap-3 rounded-xl p-4">
                    <input
                      type="checkbox"
                      checked={form.emailNotificacoesAtivo}
                      onChange={(e) => atualizarForm({ emailNotificacoesAtivo: e.target.checked })}
                      className="mt-0.5 h-4 w-4 accent-[var(--cor-destaque)]"
                    />
                    <span className="text-xs">
                      <strong className="block text-sm" style={{ color: 'var(--cor-texto)' }}>
                        E-mail para lembretes e avisos
                      </strong>
                      <span style={{ color: 'var(--cor-texto-suave)' }}>
                        Verificação de cadastro e recuperação de senha permanecem sempre ativos.
                      </span>
                    </span>
                  </label>

                  <label className="kort-card-suave flex cursor-pointer items-start gap-3 rounded-xl p-4">
                    <input
                      type="checkbox"
                      checked={form.whatsAppAtivo}
                      onChange={(e) => atualizarForm({ whatsAppAtivo: e.target.checked })}
                      className="mt-0.5 h-4 w-4 accent-[var(--cor-destaque)]"
                    />
                    <span className="text-xs">
                      <strong className="block text-sm" style={{ color: 'var(--cor-texto)' }}>
                        WhatsApp (API Oficial da Meta)
                      </strong>
                      <span style={{ color: 'var(--cor-texto-suave)' }}>
                        Requer credenciais configuradas no ambiente e templates aprovados (Fase 7).
                      </span>
                    </span>
                  </label>
                </div>
              </div>
            )}

            {aba === 'tv' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      URL ou ID do vídeo / playlist do YouTube
                    </label>
                    <input
                      type="text"
                      maxLength={500}
                      value={form.tvYoutubeUrl ?? ''}
                      onChange={(e) => atualizarForm({ tvYoutubeUrl: e.target.value || null })}
                      placeholder="https://www.youtube.com/watch?v=... ou playlist"
                      className="kort-input"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Duração do overlay (segundos)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="600"
                      value={form.tvOverlayDuracaoSegundos}
                      onChange={(e) => atualizarForm({ tvOverlayDuracaoSegundos: Number(e.target.value) })}
                      className="kort-input"
                    />
                  </div>
                </div>

                <label className="kort-card-suave flex cursor-pointer items-center gap-3 rounded-xl p-4">
                  <input
                    type="checkbox"
                    checked={form.tvSomAtivo}
                    onChange={(e) => atualizarForm({ tvSomAtivo: e.target.checked })}
                    className="h-4 w-4 accent-[var(--cor-destaque)]"
                  />
                  <span className="text-xs">
                    <strong className="block text-sm" style={{ color: 'var(--cor-texto)' }}>
                      Ativar aviso sonoro na TV
                    </strong>
                    <span style={{ color: 'var(--cor-texto-suave)' }}>
                      Toca um alerta curto quando o overlay aparece (Fase 6).
                    </span>
                  </span>
                </label>

                <div className="kort-card-suave rounded-xl p-4">
                  <p className="text-xs font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                    PIN de acesso da TV (4 dígitos)
                  </p>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                    Na Smart TV, abra <span className="font-mono font-semibold">{window.location.origin}/tv</span> e digite este PIN de 4 números uma única vez (fica salvo na TV).
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="\d{4}"
                      maxLength={4}
                      value={tvPinInput}
                      onChange={(e) => setTvPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="0000"
                      className="kort-input w-full text-center font-mono text-2xl font-bold tracking-[0.5em] sm:w-44"
                    />
                    <button
                      type="button"
                      onClick={() => void aoSalvarPinTv()}
                      disabled={rotacionando || tvPinInput.length !== 4 || tvPinInput === tvToken}
                      className="kort-btn-destaque inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Salvar PIN
                    </button>
                    <button
                      type="button"
                      onClick={() => void aoRotacionarToken()}
                      disabled={rotacionando}
                      className="kort-btn-contorno inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${rotacionando ? 'animate-spin' : ''}`} />
                      Gerar aleatório
                    </button>
                    <button
                      type="button"
                      onClick={() => void aoCopiarUrlTv()}
                      className="kort-btn-contorno inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    >
                      {copiado ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiado ? 'Link copiado' : 'Copiar link /tv'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={salvando}
              className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {salvando ? 'Salvando...' : 'Salvar configurações'}
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
