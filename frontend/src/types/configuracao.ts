export interface ConfiguracaoPublica {
  nome: string;
  logoUrl: string | null;
  corPrimaria: string;
  corSecundaria: string;
  endereco: string | null;
  telefoneContato: string | null;
  taxaAgendamentoAtiva: boolean;
  taxaTipo: 'Fixo' | 'Percentual';
  taxaValor: number;
  taxaExpiracaoMinutos: number;
  horasAntecedenciaCancelamento: number;
  intervaloGradeMinutos: number;
  fusoHorario: string;
}

export const CONFIGURACAO_PADRAO: ConfiguracaoPublica = {
  nome: 'Kort Barbearia',
  logoUrl: null,
  corPrimaria: '#111827',
  corSecundaria: '#D97706',
  endereco: null,
  telefoneContato: null,
  taxaAgendamentoAtiva: false,
  taxaTipo: 'Fixo',
  taxaValor: 0,
  taxaExpiracaoMinutos: 30,
  horasAntecedenciaCancelamento: 2,
  intervaloGradeMinutos: 15,
  fusoHorario: 'America/Sao_Paulo',
};
