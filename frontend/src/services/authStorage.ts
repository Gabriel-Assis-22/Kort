import type { AuthResposta, Usuario } from '../types/auth';

const CHAVE_ACCESS = 'kort.accessToken';
const CHAVE_REFRESH = 'kort.refreshToken';
const CHAVE_USUARIO = 'kort.usuario';

export const EVENTO_SESSAO_EXPIRADA = 'kort:sessao-expirada';

export const authStorage = {
  obterAccessToken(): string | null {
    return localStorage.getItem(CHAVE_ACCESS);
  },

  obterRefreshToken(): string | null {
    return localStorage.getItem(CHAVE_REFRESH);
  },

  obterUsuario(): Usuario | null {
    const bruto = localStorage.getItem(CHAVE_USUARIO);
    if (!bruto) return null;
    try {
      return JSON.parse(bruto) as Usuario;
    } catch {
      return null;
    }
  },

  salvarSessao(auth: AuthResposta): void {
    localStorage.setItem(CHAVE_ACCESS, auth.accessToken);
    localStorage.setItem(CHAVE_REFRESH, auth.refreshToken);
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(auth.usuario));
  },

  salvarUsuario(usuario: Usuario): void {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
  },

  limpar(): void {
    localStorage.removeItem(CHAVE_ACCESS);
    localStorage.removeItem(CHAVE_REFRESH);
    localStorage.removeItem(CHAVE_USUARIO);
  },
};
