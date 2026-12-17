export interface BannerPromocional {
  id: number;
  titulo: string;
  imagemUrl: string;
  ordem: number;
  ativo: boolean;
  validoAte: string | null;
  criadoEm: string;
  atualizadoEm: string;
}

export interface BannerInput {
  titulo: string;
  imagemUrl: string;
  ordem: number;
  ativo: boolean;
  validoAte: string | null;
}

export interface Servico {
  id: number;
  nome: string;
  descricao: string | null;
  preco: number;
  duracaoMinutos: number;
  imagemUrl: string | null;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ServicoInput {
  nome: string;
  descricao: string | null;
  preco: number;
  duracaoMinutos: number;
  imagemUrl: string | null;
  ativo: boolean;
}

export interface ResultadoExclusaoServico {
  encontrado: boolean;
  excluidoFisicamente: boolean;
  inativado: boolean;
  mensagem: string;
}

export interface ExpedienteDia {
  id: number;
  diaSemana: number;
  ativo: boolean;
  horaInicio: string;
  horaFim: string;
  pausaInicio: string | null;
  pausaFim: string | null;
}

export interface ExpedienteDiaInput {
  diaSemana: number;
  ativo: boolean;
  horaInicio: string;
  horaFim: string;
  pausaInicio: string | null;
  pausaFim: string | null;
}

export interface BloqueioHorario {
  id: number;
  dataHoraInicio: string;
  dataHoraFim: string;
  motivo: string | null;
  criadoEm: string;
}

export interface BloqueioHorarioInput {
  dataHoraInicio: string;
  dataHoraFim: string;
  motivo: string | null;
}
