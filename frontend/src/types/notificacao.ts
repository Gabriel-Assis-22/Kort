import type { StatusAgendamento } from './agendamento';

export type TipoEventoNotificacao =
  | 'NovoAgendamento'
  | 'Cancelamento'
  | 'Recado'
  | 'TaxaConfirmada'
  | 'PreAtendimento'
  | 'PosAtendimento'
  | 'Encaixe'
  | 'AtualizacaoAgenda';

export interface TvAtendimento {
  id: number;
  clienteNome: string;
  servicosResumo: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  horaInicioLocal: string;
  horaFimLocal: string;
  status: StatusAgendamento;
  observacaoCliente: string | null;
}

export interface TvRecado {
  agendamentoId: number;
  clienteNome: string;
  horaInicioLocal: string;
  mensagem: string;
}

export interface TvEstado {
  nomeBarbearia: string;
  logoUrl: string | null;
  corBase60: string;
  corSecundaria30: string;
  corDestaque10: string;
  estiloSuperficie: 'Glass' | 'Solido';
  exibirArteBarbeiro: boolean;
  tvYoutubeUrl: string | null;
  tvOverlayDuracaoSegundos: number;
  tvSomAtivo: boolean;
  fusoHorario: string;
  atualizadoEmUtc: string;
  proximosAtendimentos: TvAtendimento[];
  recados: TvRecado[];
}

export interface EventoNotificacao {
  tipo: TipoEventoNotificacao;
  titulo: string;
  mensagem: string;
  urlDestino: string | null;
  exibirOverlayTv: boolean;
  agendamentoId: number | null;
  clienteNome: string | null;
  servicosResumo: string | null;
  valorPrevisto: number | null;
  valorTaxaPaga: number | null;
  ocorridoEmUtc: string;
}

export interface PayloadAlertaTempoReal {
  evento: EventoNotificacao;
  estadoTv: TvEstado;
}
