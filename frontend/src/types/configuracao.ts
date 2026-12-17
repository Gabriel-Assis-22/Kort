export type EstiloSuperficie = 'Glass' | 'Solido';
export type ModoTemaConfig = 'Escuro' | 'Claro';
export type ModoTemaAtivo = 'dark' | 'light';

export interface PaletaTema {
  corBase60: string;
  corSecundaria30: string;
  corDestaque10: string;
}

export interface PreviewTema extends Partial<PaletaTema> {
  estiloSuperficie?: EstiloSuperficie;
  exibirSobreposicaoImagens?: boolean;
  exibirArteBarbeiro?: boolean;
}

export interface ConfiguracaoPublica {
  nome: string;
  logoUrl: string | null;
  corBase60: string;
  corSecundaria30: string;
  corDestaque10: string;
  estiloSuperficie: EstiloSuperficie;
  temaInicial: ModoTemaConfig;
  aplicarTemaAosClientes: boolean;
  exibirSobreposicaoImagens: boolean;
  exibirArteBarbeiro: boolean;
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

export interface ConfiguracaoAdmin extends ConfiguracaoPublica {
  id: number;
  chavePix: string | null;
  pixNomeRecebedor: string | null;
  pixCidade: string | null;
  whatsAppAtivo: boolean;
  emailNotificacoesAtivo: boolean;
  minutosAlertaPreAtendimento: number;
  encaixeExpiracaoMinutos: number;
  tvYoutubeUrl: string | null;
  tvOverlayDuracaoSegundos: number;
  tvSomAtivo: boolean;
  tvTokenAcesso: string;
  atualizadoEm: string;
}

export interface ConfiguracaoInput {
  nome: string;
  logoUrl: string | null;
  corBase60: string;
  corSecundaria30: string;
  corDestaque10: string;
  estiloSuperficie: EstiloSuperficie;
  temaInicial: ModoTemaConfig;
  aplicarTemaAosClientes: boolean;
  exibirSobreposicaoImagens: boolean;
  exibirArteBarbeiro: boolean;
  endereco: string | null;
  telefoneContato: string | null;
  taxaAgendamentoAtiva: boolean;
  taxaTipo: 'Fixo' | 'Percentual';
  taxaValor: number;
  taxaExpiracaoMinutos: number;
  horasAntecedenciaCancelamento: number;
  chavePix: string | null;
  pixNomeRecebedor: string | null;
  pixCidade: string | null;
  whatsAppAtivo: boolean;
  emailNotificacoesAtivo: boolean;
  minutosAlertaPreAtendimento: number;
  encaixeExpiracaoMinutos: number;
  intervaloGradeMinutos: number;
  fusoHorario: string;
  tvYoutubeUrl: string | null;
  tvOverlayDuracaoSegundos: number;
  tvSomAtivo: boolean;
}

export const PALETA_KORT_CLASSICO: PaletaTema = {
  corBase60: '#161a1d',
  corSecundaria30: '#d3d3d3',
  corDestaque10: '#660708',
};

export const CONFIGURACAO_PADRAO: ConfiguracaoPublica = {
  nome: 'Kort Barbearia',
  logoUrl: null,
  corBase60: PALETA_KORT_CLASSICO.corBase60,
  corSecundaria30: PALETA_KORT_CLASSICO.corSecundaria30,
  corDestaque10: PALETA_KORT_CLASSICO.corDestaque10,
  estiloSuperficie: 'Glass',
  temaInicial: 'Escuro',
  aplicarTemaAosClientes: true,
  exibirSobreposicaoImagens: true,
  exibirArteBarbeiro: true,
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
