import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Phone,
  Play,
  RefreshCw,
  UserX,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ModalFechamentoAtendimento,
  type AlvoFechamento,
} from '../../components/barbeiro/ModalFechamentoAtendimento';
import { EVENTO_AGENDA_ATUALIZADA } from '../../components/barbeiro/MonitorTempoRealBarbeiro';
import { AdminLayout } from '../../layouts/AdminLayout';
import { agendamentoService } from '../../services/agendamentoService';
import { extrairMensagemErro } from '../../services/api';
import {
  CORES_STATUS_AGENDAMENTO,
  LABELS_STATUS_AGENDAMENTO,
  type Agendamento,
  type StatusAgendamento,
} from '../../types/agendamento';
import { formatarDataHoraLocal, formatarMoeda, hojeInputDate } from '../../utils/formatadores';

function somarDias(dataIso: string, delta: number): string {
  const [ano, mes, dia] = dataIso.split('-').map(Number);
  const d = new Date(ano, mes - 1, dia + delta);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function AgendaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [dataFiltro, setDataFiltro] = useState(hojeInputDate);
  const [statusFiltro, setStatusFiltro] = useState<StatusAgendamento | ''>('');
  const [somenteData, setSomenteData] = useState(true);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [processandoId, setProcessandoId] = useState<number | null>(null);
  const [alvoFechamento, setAlvoFechamento] = useState<AlvoFechamento | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await agendamentoService.obterTodos({
        dataInicio: somenteData ? dataFiltro : undefined,
        dataFim: somenteData ? dataFiltro : undefined,
        status: statusFiltro,
      });
      setAgendamentos(dados);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível carregar a agenda.'));
    } finally {
      setCarregando(false);
    }
  }, [dataFiltro, statusFiltro, somenteData]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  // Atualiza automaticamente a agenda quando chegam eventos SignalR no painel.
  useEffect(() => {
    const aoAtualizar = () => void carregar();
    window.addEventListener(EVENTO_AGENDA_ATUALIZADA, aoAtualizar);
    return () => window.removeEventListener(EVENTO_AGENDA_ATUALIZADA, aoAtualizar);
  }, [carregar]);

  // Abre automaticamente o modal de fechamento ao chegar de uma notificação Web Push (?fechar=ID).
  useEffect(() => {
    const fecharParam = searchParams.get('fechar');
    if (!fecharParam) return;
    const id = Number(fecharParam);
    if (!Number.isInteger(id) || id <= 0) return;

    const abrirPorId = async () => {
      try {
        const ag = await agendamentoService.obterPorId(id);
        if (ag.statusPagamento === 'Pendente' && ag.status !== 'Cancelado' && ag.status !== 'NaoCompareceu') {
          setAlvoFechamento({
            agendamentoId: ag.id,
            clienteNome: ag.clienteNome,
            servicosResumo: ag.servicos.map((s) => s.nome).join(' + '),
            valorPrevisto: ag.valorTotalPrevisto,
            valorTaxaPaga: ag.valorTaxaPaga,
          });
        }
      } catch {
        // Agendamento já encerrado ou indisponível.
      } finally {
        searchParams.delete('fechar');
        setSearchParams(searchParams, { replace: true });
      }
    };

    void abrirPorId();
  }, [searchParams, setSearchParams]);

  async function executarAcao(id: number, acao: () => Promise<unknown>, textoSucesso: string) {
    setProcessandoId(id);
    setErro(null);
    setMensagem(null);
    try {
      await acao();
      setMensagem(textoSucesso);
      await carregar();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível executar a ação.'));
    } finally {
      setProcessandoId(null);
    }
  }

  return (
    <AdminLayout
      titulo="Agenda"
      subtitulo="Acompanhe atendimentos, aprove pagamentos de taxa Pix e atualize o status."
      acaoDireita={
        <button
          type="button"
          onClick={() => void carregar()}
          className="kort-btn-contorno inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`} />
          Atualizar
        </button>
      }
    >
      <div className="space-y-5">
        <div className="kort-card flex flex-col justify-between gap-4 rounded-2xl p-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSomenteData(true);
                setDataFiltro((d) => somarDias(d, -1));
              }}
              className="kort-btn-contorno flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg"
              aria-label="Dia anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="date"
              value={dataFiltro}
              onChange={(e) => {
                setSomenteData(true);
                setDataFiltro(e.target.value);
              }}
              className="kort-input h-9 w-auto py-1"
            />
            <button
              type="button"
              onClick={() => {
                setSomenteData(true);
                setDataFiltro((d) => somarDias(d, 1));
              }}
              className="kort-btn-contorno flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg"
              aria-label="Próximo dia"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSomenteData(true);
                setDataFiltro(hojeInputDate());
              }}
              className={`h-9 cursor-pointer rounded-lg px-3 text-xs font-semibold ${
                somenteData && dataFiltro === hojeInputDate() ? 'kort-btn-destaque' : 'kort-btn-contorno'
              }`}
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => setSomenteData((v) => !v)}
              className={`h-9 cursor-pointer rounded-lg px-3 text-xs font-semibold ${
                !somenteData ? 'kort-btn-destaque' : 'kort-btn-contorno'
              }`}
            >
              Todas as datas
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSomenteData(false);
                setStatusFiltro(statusFiltro === 'AguardandoTaxa' ? '' : 'AguardandoTaxa');
              }}
              className={`h-9 cursor-pointer rounded-lg px-3 text-xs font-semibold ${
                statusFiltro === 'AguardandoTaxa' ? 'kort-btn-destaque' : 'kort-btn-contorno'
              }`}
            >
              Pix pendentes
            </button>
            <select
              value={statusFiltro}
              onChange={(e) => setStatusFiltro(e.target.value as StatusAgendamento | '')}
              className="kort-input h-9 w-auto py-1 text-xs"
              aria-label="Filtrar por status"
            >
              <option value="">Todos os status</option>
              {(Object.keys(LABELS_STATUS_AGENDAMENTO) as StatusAgendamento[]).map((st) => (
                <option key={st} value={st}>
                  {LABELS_STATUS_AGENDAMENTO[st]}
                </option>
              ))}
            </select>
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

        {carregando ? (
          <div className="kort-card rounded-2xl p-10 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Carregando agenda...
          </div>
        ) : agendamentos.length === 0 ? (
          <div className="kort-card rounded-2xl p-10 text-center">
            <Calendar className="mx-auto h-8 w-8 opacity-50" style={{ color: 'var(--cor-texto-suave)' }} />
            <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
              Nenhum agendamento encontrado para este filtro.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {agendamentos.map((item) => {
              const ocupado = processandoId === item.id;
              const horaInicio = new Date(item.dataHoraInicio).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              });
              const horaFim = new Date(item.dataHoraFim).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <article key={item.id} className="kort-card space-y-3 rounded-2xl p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold"
                          style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          {somenteData ? `${horaInicio} – ${horaFim}` : formatarDataHoraLocal(item.dataHoraInicio)}
                        </span>
                        <span className="text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                          {item.clienteNome}
                        </span>
                        <span className="font-mono text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                          #KORT{item.id}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${CORES_STATUS_AGENDAMENTO[item.status]}`}>
                          {LABELS_STATUS_AGENDAMENTO[item.status]}
                        </span>
                      </div>

                      <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {item.clienteTelefone || 'Sem telefone'}
                        </span>
                        {' · '}
                        {item.servicos.map((s) => s.nome).join(' + ')}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-base font-bold" style={{ color: 'var(--cor-texto)' }}>
                        {formatarMoeda(item.valorTotalPrevisto)}
                      </p>
                      {item.status === 'AguardandoTaxa' && (
                        <p className="text-xs font-semibold text-amber-400">
                          Taxa: {formatarMoeda(item.valorTaxaPrevista)}
                        </p>
                      )}
                      {item.valorTaxaPaga > 0 && (
                        <p className="text-xs text-emerald-500">
                          Taxa paga: {formatarMoeda(item.valorTaxaPaga)} · Restante: {formatarMoeda(item.valorRestante)}
                        </p>
                      )}
                    </div>
                  </div>

                  {item.observacaoCliente && (
                    <p className="kort-card-suave rounded-xl px-3.5 py-2 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                      <strong style={{ color: 'var(--cor-texto)' }}>Recado do cliente:</strong> {item.observacaoCliente}
                    </p>
                  )}

                  {item.status === 'AguardandoTaxa' && (
                    <div className="flex flex-wrap gap-2 border-t pt-3" style={{ borderColor: 'var(--cor-borda)' }}>
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() =>
                          void executarAcao(
                            item.id,
                            () => agendamentoService.confirmarTaxa(item.id),
                            `Pagamento da taxa confirmado para ${item.clienteNome}.`,
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirmar pagamento da taxa
                      </button>
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => {
                          if (!window.confirm(`Recusar taxa e cancelar a reserva de ${item.clienteNome}?`)) return;
                          void executarAcao(
                            item.id,
                            () => agendamentoService.recusarTaxa(item.id),
                            'Reserva recusada e horário liberado.',
                          );
                        }}
                        className="kort-btn-contorno inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-red-400 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Recusar / Cancelar
                      </button>
                    </div>
                  )}

                  {(item.status === 'Confirmado' || item.status === 'EmAndamento') && (
                    <div className="flex flex-wrap gap-2 border-t pt-3" style={{ borderColor: 'var(--cor-borda)' }}>
                      {item.status === 'Confirmado' && (
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() =>
                            void executarAcao(
                              item.id,
                              () => agendamentoService.atualizarStatus(item.id, 'EmAndamento'),
                              'Atendimento iniciado.',
                            )
                          }
                          className="kort-btn-contorno inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-60"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Iniciar
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() =>
                          setAlvoFechamento({
                            agendamentoId: item.id,
                            clienteNome: item.clienteNome,
                            servicosResumo: item.servicos.map((s) => s.nome).join(' + '),
                            valorPrevisto: item.valorTotalPrevisto,
                            valorTaxaPaga: item.valorTaxaPaga,
                          })
                        }
                        className="kort-btn-destaque inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-60"
                      >
                        <DollarSign className="h-3.5 w-3.5" />
                        Concluir / Fechar pagamento
                      </button>
                      {item.status === 'Confirmado' && (
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => {
                            if (!window.confirm(`Marcar ${item.clienteNome} como não compareceu?`)) return;
                            void executarAcao(
                              item.id,
                              () => agendamentoService.atualizarStatus(item.id, 'NaoCompareceu'),
                              'Marcado como não compareceu.',
                            );
                          }}
                          className="kort-btn-contorno inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-amber-400 disabled:opacity-60"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          Não compareceu
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => {
                          if (!window.confirm(`Cancelar o agendamento de ${item.clienteNome}?`)) return;
                          void executarAcao(
                            item.id,
                            () => agendamentoService.atualizarStatus(item.id, 'Cancelado'),
                            'Agendamento cancelado.',
                          );
                        }}
                        className="kort-btn-contorno inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-400 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelar
                      </button>
                    </div>
                  )}

                  {item.status === 'Concluido' && item.statusPagamento === 'Pendente' && (
                    <div className="flex flex-wrap gap-2 border-t pt-3" style={{ borderColor: 'var(--cor-borda)' }}>
                      <button
                        type="button"
                        onClick={() =>
                          setAlvoFechamento({
                            agendamentoId: item.id,
                            clienteNome: item.clienteNome,
                            servicosResumo: item.servicos.map((s) => s.nome).join(' + '),
                            valorPrevisto: item.valorTotalPrevisto,
                            valorTaxaPaga: item.valorTaxaPaga,
                          })
                        }
                        className="kort-btn-destaque inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        <DollarSign className="h-3.5 w-3.5" />
                        Fechar pagamento pendente
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {alvoFechamento && (
        <ModalFechamentoAtendimento
          alvo={alvoFechamento}
          aoFechar={() => setAlvoFechamento(null)}
          aoConcluir={(lanc) => {
            setAlvoFechamento(null);
            setMensagem(`Pagamento de ${lanc.clienteNome} registrado com sucesso.`);
            void carregar();
          }}
        />
      )}
    </AdminLayout>
  );
}
