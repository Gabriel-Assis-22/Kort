import type { StatusPagamento } from './agendamento';

export type FormaPagamento = 'Pix' | 'Dinheiro' | 'Cartao';
export type AcaoFechamento = 'Confirmar' | 'Ajustar' | 'Fiado';

export interface FecharAtendimentoInput {
  acao: AcaoFechamento;
  valorFinalPago?: number | null;
  formaPagamento?: FormaPagamento | null;
  observacao?: string | null;
}

export interface BaixarFiadoInput {
  formaPagamento: FormaPagamento;
  valorFinalPago?: number | null;
  observacao?: string | null;
}

export interface LancamentoFinanceiro {
  id: number;
  agendamentoId: number;
  clienteId: number;
  clienteNome: string;
  clienteTelefone: string;
  dataHoraAtendimento: string;
  statusAgendamento: string;
  servicosResumo: string;
  valorPrevisto: number;
  valorTaxaPaga: number;
  valorFinalPago: number | null;
  valorRestante: number;
  statusPagamento: StatusPagamento;
  formaPagamento: FormaPagamento | null;
  dataBaixa: string | null;
  observacao: string | null;
}

export interface ClienteFiado {
  clienteId: number;
  clienteNome: string;
  clienteTelefone: string;
  quantidade: number;
  totalEmAberto: number;
  itens: LancamentoFinanceiro[];
}

export interface FiadoResumo {
  totalGeralEmAberto: number;
  totalClientes: number;
  clientes: ClienteFiado[];
}

export interface PontoEvolucaoFinanceira {
  data: string;
  label: string;
  bruto: number;
  liquido: number;
  quantidade: number;
}

export interface ServicoRanking {
  nome: string;
  quantidade: number;
  receitaTotal: number;
}

export interface FormaPagamentoResumo {
  forma: string;
  quantidade: number;
  total: number;
}

export interface DashboardFinanceiro {
  dataInicio: string;
  dataFim: string;
  faturamentoBruto: number;
  faturamentoLiquido: number;
  totalAReceber: number;
  totalFiado: number;
  totalTaxasRetidas: number;
  ticketMedio: number;
  quantidadeAtendimentosPagos: number;
  totalAgendamentosPeriodo: number;
  totalCanceladosOuFaltas: number;
  taxaCancelamentoPercentual: number;
  evolucaoDiaria: PontoEvolucaoFinanceira[];
  servicosMaisRealizados: ServicoRanking[];
  porFormaPagamento: FormaPagamentoResumo[];
}

export const LABELS_STATUS_PAGAMENTO: Record<StatusPagamento, string> = {
  Pendente: 'Pendente',
  Pago: 'Pago',
  PagoComAjuste: 'Pago c/ ajuste',
  Fiado: 'Fiado',
  TaxaRetida: 'Taxa retida',
};

export const CORES_STATUS_PAGAMENTO: Record<StatusPagamento, string> = {
  Pendente: 'bg-amber-500/20 text-amber-400',
  Pago: 'bg-emerald-500/20 text-emerald-400',
  PagoComAjuste: 'bg-sky-500/20 text-sky-400',
  Fiado: 'bg-rose-500/20 text-rose-400',
  TaxaRetida: 'bg-purple-500/20 text-purple-400',
};

export const LABELS_FORMA_PAGAMENTO: Record<string, string> = {
  Pix: 'Pix',
  Dinheiro: 'Dinheiro',
  Cartao: 'Cartão',
  NaoInformada: 'Não informada',
};
