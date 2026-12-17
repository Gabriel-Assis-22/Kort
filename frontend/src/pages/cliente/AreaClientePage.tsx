import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  MessageSquare,
  QrCode,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PixBrCodeCard } from '../../components/cliente/PixBrCodeCard';
import { useAuth } from '../../hooks/useAuth';
import { useTema } from '../../hooks/useTema';
import { BaseLayout } from '../../layouts/BaseLayout';
import { agendamentoService } from '../../services/agendamentoService';
import { extrairMensagemErro } from '../../services/api';
import {
  CORES_STATUS_AGENDAMENTO,
  LABELS_STATUS_AGENDAMENTO,
  type Agendamento,
} from '../../types/agendamento';
import { formatarDataHoraLocal, formatarMoeda } from '../../utils/formatadores';

export function AreaClientePage() {
  const { usuario } = useAuth();
  const { configuracao } = useTema();

  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [pixAberto, setPixAberto] = useState<Agendamento | null>(null);
  const [editandoObsId, setEditandoObsId] = useState<number | null>(null);
  const [textoObs, setTextoObs] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      setAgendamentos(await agendamentoService.obterMeus());
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível carregar seus agendamentos.'));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function aoCancelar(item: Agendamento) {
    const faltaHoras = (new Date(item.dataHoraInicio).getTime() - Date.now()) / 3_600_000;
    const avisoTaxa =
      item.valorTaxaPaga > 0 && faltaHoras < configuracao.horasAntecedenciaCancelamento
        ? `\n\nAtenção: faltam menos de ${configuracao.horasAntecedenciaCancelamento}h para o atendimento. A taxa paga (${formatarMoeda(item.valorTaxaPaga)}) ficará retida.`
        : '';

    if (!window.confirm(`Deseja cancelar o agendamento de ${formatarDataHoraLocal(item.dataHoraInicio)}?${avisoTaxa}`)) {
      return;
    }

    setErro(null);
    setMensagem(null);
    try {
      const resp = await agendamentoService.cancelar(item.id);
      setMensagem(resp.mensagem);
      if (pixAberto?.id === item.id) setPixAberto(null);
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível cancelar o agendamento.'));
    }
  }

  async function aoSalvarObservacao(id: number) {
    setErro(null);
    setMensagem(null);
    try {
      await agendamentoService.atualizarObservacao(id, textoObs.trim() || null);
      setEditandoObsId(null);
      setMensagem('Recado atualizado com sucesso.');
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível salvar o recado.'));
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div className="kort-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--cor-destaque)', color: 'var(--cor-destaque-texto)' }}
            >
              <User className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                {usuario?.nome}
              </h1>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                {usuario?.email} · {usuario?.telefoneWhatsApp}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {usuario?.emailVerificado ? (
              <>
                <span className="kort-card-suave inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  E-mail verificado
                </span>
                <Link
                  to="/agendar"
                  className="kort-btn-destaque inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Novo agendamento
                </Link>
              </>
            ) : (
              <Link
                to="/verificacao-pendente"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-400"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Confirmar e-mail para agendar
              </Link>
            )}
          </div>
        </div>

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

        {pixAberto && pixAberto.pixBrCodeCopiaECola && (
          <div className="kort-card space-y-3 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                Pagamento da taxa — Agendamento #{pixAberto.id}
              </h2>
              <button
                type="button"
                onClick={() => setPixAberto(null)}
                className="kort-btn-contorno flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
                aria-label="Fechar QR Code"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <PixBrCodeCard
              agendamentoId={pixAberto.id}
              valorTaxa={pixAberto.valorTaxaPrevista}
              codigoCopiaECola={pixAberto.pixBrCodeCopiaECola}
              expiraEm={pixAberto.taxaExpiraEm}
            />
          </div>
        )}

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
            Meus agendamentos
          </h2>

          {carregando ? (
            <div className="kort-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
              Carregando histórico...
            </div>
          ) : agendamentos.length === 0 ? (
            <div className="kort-card rounded-2xl p-10 text-center">
              <p className="text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
                Você ainda não possui agendamentos.
              </p>
              {usuario?.emailVerificado && (
                <Link
                  to="/agendar"
                  className="kort-btn-destaque mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Agendar agora
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {agendamentos.map((item) => {
                const podeCancelar = item.status === 'AguardandoTaxa' || item.status === 'Confirmado';
                const ativo = podeCancelar || item.status === 'EmAndamento';
                const editando = editandoObsId === item.id;

                return (
                  <article key={item.id} className="kort-card space-y-3 rounded-2xl p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                            {formatarDataHoraLocal(item.dataHoraInicio)}
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${CORES_STATUS_AGENDAMENTO[item.status]}`}>
                            {LABELS_STATUS_AGENDAMENTO[item.status]}
                          </span>
                          {item.statusPagamento === 'TaxaRetida' && (
                            <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-red-400 uppercase">
                              Taxa retida
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                          {item.servicos.map((s) => s.nome).join(' + ')}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-bold" style={{ color: 'var(--cor-texto)' }}>
                          {formatarMoeda(item.valorTotalPrevisto)}
                        </p>
                        {item.valorTaxaPaga > 0 && (
                          <p className="text-[11px] text-emerald-500">
                            Sinal pago: {formatarMoeda(item.valorTaxaPaga)} · Restante: {formatarMoeda(item.valorRestante)}
                          </p>
                        )}
                      </div>
                    </div>

                    {editando ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          maxLength={500}
                          value={textoObs}
                          onChange={(e) => setTextoObs(e.target.value)}
                          placeholder="Escreva um recado curto para o barbeiro..."
                          className="kort-input"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditandoObsId(null)}
                            className="kort-btn-contorno cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => void aoSalvarObservacao(item.id)}
                            className="kort-btn-destaque cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            Salvar recado
                          </button>
                        </div>
                      </div>
                    ) : (
                      item.observacaoCliente && (
                        <p className="kort-card-suave rounded-xl px-3.5 py-2 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                          <strong style={{ color: 'var(--cor-texto)' }}>Recado:</strong> {item.observacaoCliente}
                        </p>
                      )
                    )}

                    {(ativo || item.pixBrCodeCopiaECola) && (
                      <div className="flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: 'var(--cor-borda)' }}>
                        {item.status === 'AguardandoTaxa' && item.pixBrCodeCopiaECola && (
                          <button
                            type="button"
                            onClick={() => setPixAberto(item)}
                            className="kort-btn-destaque inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            Ver QR Code Pix
                          </button>
                        )}
                        {ativo && !editando && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditandoObsId(item.id);
                              setTextoObs(item.observacaoCliente ?? '');
                            }}
                            className="kort-btn-contorno inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            {item.observacaoCliente ? 'Editar recado' : 'Deixar recado'}
                          </button>
                        )}
                        {podeCancelar && (
                          <button
                            type="button"
                            onClick={() => void aoCancelar(item)}
                            className="kort-btn-contorno inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-400"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancelar
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </BaseLayout>
  );
}
