export type PerfilUsuario = 'Barbeiro' | 'Cliente';

export interface Usuario {
  id: number;
  nome: string;
  telefoneWhatsApp: string;
  email: string;
  emailVerificado: boolean;
  perfil: PerfilUsuario;
}

export interface AuthResposta {
  accessToken: string;
  accessTokenExpiraEm: string;
  refreshToken: string;
  refreshTokenExpiraEm: string;
  usuario: Usuario;
}

export interface CadastroClienteInput {
  nome: string;
  telefoneWhatsApp: string;
  email: string;
  senha: string;
}

export interface LoginInput {
  email: string;
  senha: string;
}

export interface MensagemResposta {
  mensagem: string;
}
