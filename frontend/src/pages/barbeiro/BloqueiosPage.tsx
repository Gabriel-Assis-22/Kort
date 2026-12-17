import { CalendarOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { extrairMensagemErro } from '../../services/api';
import { bloqueioService } from '../../services/bloqueioService';
import type { BloqueioHorario } from '../../types/catalogo';
import {
  formatarDataHoraLocal,
  hojeInputDate,
  paraInputDate,
  paraInputDateTimeLocal,
} from '../../utils/formatadores';

export function BloqueiosPage() {
  const [bloqueios, setBloqueios] = useState<BloqueioHorario[]>([]);
  const [apenasFuturos, setApenasFuturos] = useState(true);
  const [carregando, setCarregando] = useState(true);
  const [formAberto, setFormAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [diaInteiro, setDiaInteiro] = useState(false);
  const [dataDia, setDataDia] = useState(hojeInputDate);
  const [inicioLocal, setInicioLocal] = useState('');
  const [fimLocal, setFimLocal] = useState('');
  const [motivo, setMotivo] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      setBloqueios(await bloqueioService.obterTodos(apenasFuturos));
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível carregar os bloqueios.'));
    } finally {
      setCarregando(false);
    }
  }, [apenasFuturos]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  function abrirNovo() {
    const hoje = hojeInputDate();
    setEditandoId(null);
    setDiaInteiro(false);
    setDataDia(hoje);
    setInicioLocal(`${hoje}T15:00`);
    setFimLocal(`${hoje}T16:00`);
    setMotivo('');
    setErro(null);
    setFormAberto(true);
  }

  function abrirEdicao(item: BloqueioHorario) {
    const ini = paraInputDateTimeLocal(item.dataHoraInicio);
    const fim = paraInputDateTimeLocal(item.dataHoraFim);
    const ehDiaInteiro = ini.endsWith('T00:00') && fim.endsWith('T23:59') && ini.slice(0, 10) === fim.slice(0, 10);

    setEditandoId(item.id);
    setDiaInteiro(ehDiaInteiro);
    setDataDia(paraInputDate(item.dataHoraInicio));
    setInicioLocal(ini);
    setFimLocal(fim);
    setMotivo(item.motivo ?? '');
    setErro(null);
    setFormAberto(true);
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setMensagem(null);

    const inicioIso = diaInteiro
      ? new Date(`${dataDia}T00:00:00`).toISOString()
      : new Date(inicioLocal).toISOString();
    const fimIso = diaInteiro
      ? new Date(`${dataDia}T23:59:59`).toISOString()
      : new Date(fimLocal).toISOString();

    if (new Date(fimIso) <= new Date(inicioIso)) {
      setErro('O término do bloqueio deve ser maior que o início.');
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        dataHoraInicio: inicioIso,
        dataHoraFim: fimIso,
        motivo: motivo.trim() || null,
      };

      if (editandoId) {
        await bloqueioService.atualizar(editandoId, payload);
        setMensagem('Bloqueio atualizado com sucesso.');
      } else {
        await bloqueioService.adicionar(payload);
        setMensagem('Bloqueio criado com sucesso.');
      }

      setFormAberto(false);
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível salvar o bloqueio.'));
    } finally {
      setSalvando(false);
    }
  }

  async function aoExcluir(item: BloqueioHorario) {
    if (!window.confirm('Deseja remover este bloqueio de horário?')) return;
    setErro(null);
    setMensagem(null);
    try {
      await bloqueioService.excluir(item.id);
      setMensagem('Bloqueio excluído com sucesso.');
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível excluir o bloqueio.'));
    }
  }

  const agora = new Date();

  return (
    <AdminLayout
      titulo="Bloqueios de Horário"
      subtitulo="Trave janelas específicas (ex.: compromisso 15h–16h) ou dias inteiros rapidamente."
      acaoDireita={
        <button
          type="button"
          onClick={abrirNovo}
          className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Novo bloqueio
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
                {editandoId ? 'Editar bloqueio' : 'Novo bloqueio'}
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

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDiaInteiro(false)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold ${
                  !diaInteiro ? 'kort-btn-destaque' : 'kort-btn-contorno'
                }`}
              >
                Intervalo específico
              </button>
              <button
                type="button"
                onClick={() => setDiaInteiro(true)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold ${
                  diaInteiro ? 'kort-btn-destaque' : 'kort-btn-contorno'
                }`}
              >
                Dia inteiro
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {diaInteiro ? (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    Data
                  </label>
                  <input
                    type="date"
                    required
                    value={dataDia}
                    onChange={(e) => setDataDia(e.target.value)}
                    className="kort-input"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Início
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={inicioLocal}
                      onChange={(e) => setInicioLocal(e.target.value)}
                      className="kort-input"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                      Término
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={fimLocal}
                      onChange={(e) => setFimLocal(e.target.value)}
                      className="kort-input"
                    />
                  </div>
                </>
              )}

              <div className={diaInteiro ? '' : 'md:col-span-2'}>
                <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Motivo (opcional)
                </label>
                <input
                  type="text"
                  maxLength={250}
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ex.: Compromisso pessoal, feriado..."
                  className="kort-input"
                />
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
                {salvando ? 'Salvando...' : 'Salvar bloqueio'}
              </button>
            </div>
          </form>
        )}

        <div className="flex items-center justify-end">
          <label className="kort-card-suave inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={apenasFuturos}
              onChange={(e) => setApenasFuturos(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--cor-destaque)]"
            />
            <span style={{ color: 'var(--cor-texto)' }}>Mostrar apenas futuros / em vigor</span>
          </label>
        </div>

        {carregando ? (
          <div className="kort-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Carregando bloqueios...
          </div>
        ) : bloqueios.length === 0 ? (
          <div className="kort-card rounded-2xl p-10 text-center">
            <CalendarOff className="mx-auto h-8 w-8 opacity-50" style={{ color: 'var(--cor-texto-suave)' }} />
            <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
              Nenhum bloqueio encontrado.
            </p>
          </div>
        ) : (
          <div className="kort-card divide-y rounded-2xl" style={{ borderColor: 'var(--cor-borda)' }}>
            {bloqueios.map((item) => {
              const ini = new Date(item.dataHoraInicio);
              const fim = new Date(item.dataHoraFim);
              const passado = fim < agora;
              const emVigor = ini <= agora && fim >= agora;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-5"
                  style={{ borderColor: 'var(--cor-borda)', opacity: passado ? 0.65 : 1 }}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
                        {formatarDataHoraLocal(item.dataHoraInicio)} — {formatarDataHoraLocal(item.dataHoraFim)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          passado
                            ? 'bg-neutral-500/15 text-neutral-400'
                            : emVigor
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-emerald-500/15 text-emerald-500'
                        }`}
                      >
                        {passado ? 'Encerrado' : emVigor ? 'Em vigor' : 'Agendado'}
                      </span>
                    </div>
                    {item.motivo && (
                      <p className="mt-1 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                        {item.motivo}
                      </p>
                    )}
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
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
