export type StatusAgendamento =
  | 'AguardandoTaxa'
  | 'Confirmado'
  | 'EmAndamento'
  | 'Concluido'
  | 'Cancelado'
  | 'NaoCompareceu';

export type StatusPagamento = 'Pendente' | 'Pago' | 'PagoComAjuste' | 'Fiado' | 'TaxaRetida';

export interface HorarioDisponivel {
  dataHoraInicioUtc: string;
  dataHoraFimUtc: string;
  horaInicioLocal: string;
  horaFimLocal: string;
}

export interface DisponibilidadeResposta {
  data: string;
  fusoHorario: string;
  duracaoTotalMinutos: number;
  valorTotalPrevisto: number;
  taxaAgendamentoAtiva: boolean;
  valorTaxaPrevista: number;
  motivoIndisponibilidade: string | null;
  horarios: HorarioDisponivel[];
}

export interface AgendamentoServico {
  id: number;
  servicoId: number;
  nome: string;
  preco: number;
  duracaoMinutos: number;
}

export interface Agendamento {
  id: number;
  clienteId: number;
  clienteNome: string;
  clienteTelefone: string;
  clienteEmail: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  observacaoCliente: string | null;
  status: StatusAgendamento;
  valorTotalPrevisto: number;
  valorTaxaPrevista: number;
  valorTaxaPaga: number;
  valorRestante: number;
  statusPagamento: StatusPagamento;
  pixBrCodeCopiaECola: string | null;
  taxaExpiraEm: string | null;
  criadoEm: string;
  servicos: AgendamentoServico[];
}

export interface CriarAgendamentoInput {
  servicoIds: number[];
  dataHoraInicio: string;
  observacaoCliente: string | null;
}

export interface ResultadoCancelamento {
  agendamentoId: number;
  taxaRetida: boolean;
  valorTaxaRetida: number;
  mensagem: string;
}

export const LABELS_STATUS_AGENDAMENTO: Record<StatusAgendamento, string> = {
  AguardandoTaxa: 'Aguardando taxa',
  Confirmado: 'Confirmado',
  EmAndamento: 'Em andamento',
  Concluido: 'Concluído',
  Cancelado: 'Cancelado',
  NaoCompareceu: 'Não compareceu',
};

export const CORES_STATUS_AGENDAMENTO: Record<StatusAgendamento, string> = {
  AguardandoTaxa: 'bg-amber-500/20 text-amber-400',
  Confirmado: 'bg-emerald-500/20 text-emerald-400',
  EmAndamento: 'bg-sky-500/20 text-sky-400',
  Concluido: 'bg-indigo-500/20 text-indigo-400',
  Cancelado: 'bg-neutral-500/20 text-neutral-400',
  NaoCompareceu: 'bg-red-500/20 text-red-400',
};
