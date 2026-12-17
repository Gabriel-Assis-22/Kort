export type StatusOfertaEncaixe = 'Enviada' | 'Aceita' | 'Recusada' | 'Expirada';

export interface OfertaEncaixePublica {
  primeiroNome: string;
  horarioAtualInicio: string;
  horarioAtualFim: string;
  novoInicioProposto: string;
  novoFimProposto: string;
  servicosResumo: string;
  status: StatusOfertaEncaixe;
  expiraEm: string;
  expirada: boolean;
  podeResponder: boolean;
}

export interface ResultadoRespostaEncaixe {
  status: StatusOfertaEncaixe;
  mensagem: string;
}
