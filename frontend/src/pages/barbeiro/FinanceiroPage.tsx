import {
  BarChart3,
  CheckCircle2,
  Clock3,
  CreditCard,
  DollarSign,
  Percent,
  Phone,
  Receipt,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { GraficoFaturamento } from '../../components/barbeiro/GraficoFaturamento';
import {
  ModalFechamentoAtendimento,
  type AlvoFechamento,
} from '../../components/barbeiro/ModalFechamentoAtendimento';
import { AdminLayout } from '../../layouts/AdminLayout';
import { extrairMensagemErro } from '../../services/api';
import { financeiroService } from '../../services/financeiroService';
import type { StatusPagamento } from '../../types/agendamento';
import {
  CORES_STATUS_PAGAMENTO,
  LABELS_FORMA_PAGAMENTO,
  LABELS_STATUS_PAGAMENTO,
  type DashboardFinanceiro,
  type FiadoResumo,
  type FormaPagamento,
  type LancamentoFinanceiro,
} from '../../types/financeiro';
import { formatarDataHoraLocal, formatarMoeda, hojeInputDate } from '../../utils/formatadores';

type AbaFinanceiro = 'dashboard' | 'lancamentos' | 'fiado';
type PeriodoPreset = 'diario' | 'semanal' | 'mensal' | 'personalizado';

function diasAtras(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function FinanceiroPage() {
  const [aba, setAba] = useState<AbaFinanceiro>('dashboard');
  const [periodo, setPeriodo] = useState<PeriodoPreset>('mensal');
  const [dataInicio, setDataInicio] = useState(() => diasAtras(29));
  const [dataFim, setDataFim] = useState(hojeInputDate);
  const [statusFiltro, setStatusFiltro] = useState<StatusPagamento | ''>('');

  const [dashboard, setDashboard] = useState<DashboardFinanceiro | null>(null);
  const [lancamentos, setLancamentos] = useState<LancamentoFinanceiro[]>([]);
  const [fiados, setFiados] = useState<FiadoResumo | null>(null);
  const [carregando, setCarregando] = useState(true);

  const [alvoFechamento, setAlvoFechamento] = useState<AlvoFechamento | null>(null);
  const [baixandoId, setBaixandoId] = useState<number | null>(null);
  const [formaBaixa, setFormaBaixa] = useState<FormaPagamento>('Pix');
  const [valorBaixa, setValorBaixa] = useState('');
  const [processandoBaixa, setProcessandoBaixa] = useState(false);

  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregarTudo = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const filtroDash =
        periodo === 'personalizado' ? { dataInicio, dataFim } : { periodo };
      const filtroIni =
        periodo === 'diario'
          ? hojeInputDate()
          : periodo === 'semanal'
            ? diasAtras(6)
            : periodo === 'mensal'
              ? diasAtras(29)
              : dataInicio;
      const filtroFim = periodo === 'personalizado' ? dataFim : hojeInputDate();

      const [dash, lista, resumoFiado] = await Promise.all([
        financeiroService.obterDashboard(filtroDash),
        financeiroService.obterLancamentos({
          dataInicio: filtroIni,
          dataFim: filtroFim,
          status: statusFiltro,
        }),
        financeiroService.obterFiados(),
      ]);

      setDashboard(dash);
      setLancamentos(lista);
      setFiados(resumoFiado);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível carregar os dados financeiros.'));
    } finally {
      setCarregando(false);
    }
  }, [periodo, dataInicio, dataFim, statusFiltro]);

  useEffect(() => {
    void carregarTudo();
  }, [carregarTudo]);

  function iniciarBaixa(item: LancamentoFinanceiro) {
    setBaixandoId(item.id);
    setFormaBaixa('Pix');
    setValorBaixa(item.valorPrevisto.toFixed(2));
    setErro(null);
    setMensagem(null);
  }

  async function confirmarBaixa(item: LancamentoFinanceiro) {
    const valorNum = Number(valorBaixa.replace(',', '.'));
    if (!Number.isFinite(valorNum) || valorNum < 0) {
      setErro('Informe um valor final válido para a baixa.');
      return;
    }

    setProcessandoBaixa(true);
    setErro(null);
    setMensagem(null);
    try {
      await financeiroService.baixarFiado(item.id, {
        formaPagamento: formaBaixa,
        valorFinalPago: valorNum,
      });
      setBaixandoId(null);
      setMensagem(`Baixa registrada para ${item.clienteNome} via ${LABELS_FORMA_PAGAMENTO[formaBaixa]}.`);
      await carregarTudo();
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível registrar a baixa do fiado.'));
    } finally {
      setProcessandoBaixa(false);
    }
  }

  const maxServicoQtd = Math.max(1, ...(dashboard?.servicosMaisRealizados.map((s) => s.quantidade) ?? [1]));

  return (
    <AdminLayout
      titulo="Financeiro"
      subtitulo="Acompanhe faturamento, ticket médio, lançamentos e controle de fiado."
      acaoDireita={
        <button
          type="button"
          onClick={() => void carregarTudo()}
          className="kort-btn-contorno inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`} />
          Atualizar
        </button>
      }
    >
      <div className="space-y-5">
        <div className="kort-card flex flex-col justify-between gap-4 rounded-2xl p-3 lg:flex-row lg:items-center">
          <div className="flex gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                { id: 'lancamentos', label: 'Lançamentos', icon: Receipt },
                {
                  id: 'fiado',
                  label: fiados && fiados.totalClientes > 0 ? `Fiado (${fiados.totalClientes})` : 'Fiado',
                  icon: Clock3,
                },
              ] as Array<{ id: AbaFinanceiro; label: string; icon: typeof BarChart3 }>
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setAba(id)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition"
                style={
                  aba === id
                    ? { backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }
                    : { color: 'var(--cor-texto-suave)' }
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {aba !== 'fiado' && (
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'diario', label: 'Hoje' },
                  { id: 'semanal', label: '7 dias' },
                  { id: 'mensal', label: '30 dias' },
                  { id: 'personalizado', label: 'Período' },
                ] as Array<{ id: PeriodoPreset; label: string }>
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriodo(p.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    periodo === p.id ? 'kort-btn-destaque' : 'kort-btn-contorno'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              {periodo === 'personalizado' && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={dataInicio}
                    onChange={(e) => setDataInicio(e.target.value)}
                    className="kort-input h-8 w-auto py-0.5 text-xs"
                  />
                  <span className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                    a
                  </span>
                  <input
                    type="date"
                    value={dataFim}
                    onChange={(e) => setDataFim(e.target.value)}
                    className="kort-input h-8 w-auto py-0.5 text-xs"
                  />
                </div>
              )}
            </div>
          )}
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

        {aba === 'dashboard' && dashboard && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="kort-card rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  <DollarSign className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  Bruto
                </div>
                <p className="font-display mt-1 text-2xl font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {formatarMoeda(dashboard.faturamentoBruto)}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  Previsto concluído + taxas retidas
                </p>
              </div>

              <div className="kort-card rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-emerald-500">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Líquido recebido
                </div>
                <p className="font-display mt-1 text-2xl font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {formatarMoeda(dashboard.faturamentoLiquido)}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  {dashboard.quantidadeAtendimentosPagos} pago(s)
                  {dashboard.totalTaxasRetidas > 0 ? ` · ${formatarMoeda(dashboard.totalTaxasRetidas)} ret.` : ''}
                </p>
              </div>

              <div className="kort-card rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-amber-400">
                  <Clock3 className="h-3.5 w-3.5" />
                  A receber
                </div>
                <p className="font-display mt-1 text-2xl font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {formatarMoeda(dashboard.totalAReceber)}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  Fiado no período: {formatarMoeda(dashboard.totalFiado)}
                </p>
              </div>

              <div className="kort-card rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  <CreditCard className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  Ticket médio
                </div>
                <p className="font-display mt-1 text-2xl font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {formatarMoeda(dashboard.ticketMedio)}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  Por atendimento pago
                </p>
              </div>

              <div className="kort-card rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  <Percent className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  Desistência
                </div>
                <p className="font-display mt-1 text-2xl font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {dashboard.taxaCancelamentoPercentual.toFixed(1)}%
                </p>
                <p className="text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  {dashboard.totalCanceladosOuFaltas} de {dashboard.totalAgendamentosPeriodo}
                </p>
              </div>
            </div>

            <div className="kort-card rounded-2xl p-6">
              <h2 className="font-display mb-4 text-lg font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                Evolução diária
              </h2>
              <GraficoFaturamento pontos={dashboard.evolucaoDiaria} />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="kort-card space-y-4 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  Serviços mais realizados
                </h2>
                {dashboard.servicosMaisRealizados.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                    Nenhum atendimento concluído neste período.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {dashboard.servicosMaisRealizados.map((srv) => (
                      <div key={srv.nome} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                            {srv.nome}
                          </span>
                          <span style={{ color: 'var(--cor-texto-suave)' }}>
                            {srv.quantidade}× · {formatarMoeda(srv.receitaTotal)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--cor-superficie-2)' }}>
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${(srv.quantidade / maxServicoQtd) * 100}%`,
                              backgroundColor: 'var(--cor-destaque-legivel)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="kort-card space-y-4 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  Por forma de pagamento
                </h2>
                {dashboard.porFormaPagamento.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                    Nenhum pagamento confirmado neste período.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {dashboard.porFormaPagamento.map((f) => (
                      <div
                        key={f.forma}
                        className="kort-card-suave flex items-center justify-between rounded-xl px-4 py-3 text-xs"
                      >
                        <span className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                          {LABELS_FORMA_PAGAMENTO[f.forma] ?? f.forma}
                        </span>
                        <span style={{ color: 'var(--cor-texto-suave)' }}>
                          {f.quantidade}× ·{' '}
                          <strong style={{ color: 'var(--cor-texto)' }}>{formatarMoeda(f.total)}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {aba === 'lancamentos' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                {lancamentos.length} registro(s) encontrado(s)
              </p>
              <select
                value={statusFiltro}
                onChange={(e) => setStatusFiltro(e.target.value as StatusPagamento | '')}
                className="kort-input h-9 w-auto py-1 text-xs"
                aria-label="Filtrar por status de pagamento"
              >
                <option value="">Todos os status</option>
                {(Object.keys(LABELS_STATUS_PAGAMENTO) as StatusPagamento[]).map((st) => (
                  <option key={st} value={st}>
                    {LABELS_STATUS_PAGAMENTO[st]}
                  </option>
                ))}
              </select>
            </div>

            {lancamentos.length === 0 ? (
              <div className="kort-card rounded-2xl p-10 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                Nenhum lançamento financeiro neste filtro.
              </div>
            ) : (
              <div className="kort-card divide-y rounded-2xl" style={{ borderColor: 'var(--cor-borda)' }}>
                {lancamentos.map((item) => {
                  const podeFechar =
                    item.statusPagamento === 'Pendente' &&
                    item.statusAgendamento !== 'AguardandoTaxa' &&
                    item.statusAgendamento !== 'Cancelado' &&
                    item.statusAgendamento !== 'NaoCompareceu';

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-5"
                      style={{ borderColor: 'var(--cor-borda)' }}
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                            {item.clienteNome}
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${CORES_STATUS_PAGAMENTO[item.statusPagamento]}`}>
                            {LABELS_STATUS_PAGAMENTO[item.statusPagamento]}
                          </span>
                          {item.formaPagamento && (
                            <span className="text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                              · {LABELS_FORMA_PAGAMENTO[item.formaPagamento]}
                            </span>
                          )}
                        </div>
                        <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                          {formatarDataHoraLocal(item.dataHoraAtendimento)} · {item.servicosResumo}
                        </p>
                        {item.observacao && (
                          <p className="text-[11px] italic" style={{ color: 'var(--cor-texto-suave)' }}>
                            {item.observacao}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right text-xs">
                          <p className="text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                            {formatarMoeda(item.valorFinalPago ?? item.valorPrevisto)}
                          </p>
                          {item.statusPagamento === 'PagoComAjuste' && (
                            <p style={{ color: 'var(--cor-texto-suave)' }}>
                              Previsto: {formatarMoeda(item.valorPrevisto)}
                            </p>
                          )}
                          {item.valorTaxaPaga > 0 && item.statusPagamento !== 'TaxaRetida' && (
                            <p className="text-emerald-500">Sinal: {formatarMoeda(item.valorTaxaPaga)}</p>
                          )}
                        </div>

                        {podeFechar && (
                          <button
                            type="button"
                            onClick={() =>
                              setAlvoFechamento({
                                agendamentoId: item.agendamentoId,
                                clienteNome: item.clienteNome,
                                servicosResumo: item.servicosResumo,
                                valorPrevisto: item.valorPrevisto,
                                valorTaxaPaga: item.valorTaxaPaga,
                              })
                            }
                            className="kort-btn-destaque cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            Fechar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {aba === 'fiado' && fiados && (
          <div className="space-y-4">
            <div className="kort-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
              <div>
                <p className="text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Total geral em aberto (Fiado)
                </p>
                <p className="font-display text-3xl font-bold text-rose-400">
                  {formatarMoeda(fiados.totalGeralEmAberto)}
                </p>
              </div>
              <span className="kort-card-suave rounded-full px-3.5 py-1 text-xs font-semibold" style={{ color: 'var(--cor-texto)' }}>
                {fiados.totalClientes} cliente(s) com saldo pendente
              </span>
            </div>

            {fiados.clientes.length === 0 ? (
              <div className="kort-card rounded-2xl p-10 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
                <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
                  Nenhum fiado em aberto!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {fiados.clientes.map((cliente) => (
                  <article key={cliente.clienteId} className="kort-card space-y-3 rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--cor-borda)' }}>
                      <div>
                        <h3 className="font-display text-lg font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                          {cliente.clienteNome}
                        </h3>
                        <p className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                          <Phone className="h-3 w-3" />
                          {cliente.clienteTelefone || 'Sem telefone'} · {cliente.quantidade} pendência(s)
                        </p>
                      </div>
                      <p className="text-lg font-bold text-rose-400">{formatarMoeda(cliente.totalEmAberto)}</p>
                    </div>

                    <div className="space-y-2.5">
                      {cliente.itens.map((item) => {
                        const aberto = baixandoId === item.id;
                        return (
                          <div key={item.id} className="kort-card-suave space-y-2.5 rounded-xl p-3.5 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                                  {formatarDataHoraLocal(item.dataHoraAtendimento)} · {item.servicosResumo}
                                </p>
                                <p style={{ color: 'var(--cor-texto-suave)' }}>
                                  Total: {formatarMoeda(item.valorPrevisto)}
                                  {item.valorTaxaPaga > 0
                                    ? ` · Sinal pago: ${formatarMoeda(item.valorTaxaPaga)} · Restante: ${formatarMoeda(item.valorRestante)}`
                                    : ''}
                                </p>
                              </div>
                              {!aberto && (
                                <button
                                  type="button"
                                  onClick={() => iniciarBaixa(item)}
                                  className="kort-btn-destaque cursor-pointer rounded-lg px-3 py-1.5 font-semibold"
                                >
                                  Dar baixa
                                </button>
                              )}
                            </div>

                            {aberto && (
                              <div className="flex flex-wrap items-end gap-2 border-t pt-2.5" style={{ borderColor: 'var(--cor-borda)' }}>
                                <div>
                                  <label className="mb-1 block text-[10px] font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                                    Forma
                                  </label>
                                  <select
                                    value={formaBaixa}
                                    onChange={(e) => setFormaBaixa(e.target.value as FormaPagamento)}
                                    className="kort-input h-8 w-auto py-0.5 text-xs"
                                  >
                                    <option value="Pix">Pix</option>
                                    <option value="Dinheiro">Dinheiro</option>
                                    <option value="Cartao">Cartão</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="mb-1 block text-[10px] font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                                    Valor total final (R$)
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={valorBaixa}
                                    onChange={(e) => setValorBaixa(e.target.value)}
                                    className="kort-input h-8 w-28 py-0.5 text-xs"
                                  />
                                </div>
                                <button
                                  type="button"
                                  disabled={processandoBaixa}
                                  onClick={() => void confirmarBaixa(item)}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {processandoBaixa ? 'Salvando...' : 'Confirmar baixa'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setBaixandoId(null)}
                                  className="kort-btn-contorno h-8 cursor-pointer rounded-lg px-2.5 font-semibold"
                                >
                                  Cancelar
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {alvoFechamento && (
        <ModalFechamentoAtendimento
          alvo={alvoFechamento}
          aoFechar={() => setAlvoFechamento(null)}
          aoConcluir={(lanc) => {
            setAlvoFechamento(null);
            setMensagem(`Atendimento de ${lanc.clienteNome} registrado como ${LABELS_STATUS_PAGAMENTO[lanc.statusPagamento]}.`);
            void carregarTudo();
          }}
        />
      )}
    </AdminLayout>
  );
}
