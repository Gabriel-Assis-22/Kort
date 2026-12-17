import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import { authService } from '../services/authService';
import { authStorage, EVENTO_SESSAO_EXPIRADA } from '../services/authStorage';
import type { CadastroClienteInput, LoginInput, Usuario } from '../types/auth';

export interface AuthContextData {
  usuario: Usuario | null;
  carregando: boolean;
  estaAutenticado: boolean;
  login: (input: LoginInput) => Promise<Usuario>;
  cadastrar: (input: CadastroClienteInput) => Promise<Usuario>;
  logout: () => Promise<void>;
  atualizarUsuario: () => Promise<Usuario | null>;
}

export const AuthContext = createContext<AuthContextData | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => authStorage.obterUsuario());
  const [carregando, setCarregando] = useState<boolean>(() => Boolean(authStorage.obterAccessToken()));

  const atualizarUsuario = useCallback(async (): Promise<Usuario | null> => {
    const refreshToken = authStorage.obterRefreshToken();
    if (!authStorage.obterAccessToken() && !refreshToken) {
      setUsuario(null);
      return null;
    }

    try {
      if (refreshToken) {
        const sessao = await authService.renovar(refreshToken);
        authStorage.salvarSessao(sessao);
        setUsuario(sessao.usuario);
        return sessao.usuario;
      }

      const atual = await authService.obterMe();
      authStorage.salvarUsuario(atual);
      setUsuario(atual);
      return atual;
    } catch {
      authStorage.limpar();
      setUsuario(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const sincronizar = async () => {
      if (authStorage.obterAccessToken() || authStorage.obterRefreshToken()) {
        await atualizarUsuario();
      }
      setCarregando(false);
    };

    void sincronizar();

    const aoExpirarSessao = () => setUsuario(null);
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirarSessao);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirarSessao);
  }, [atualizarUsuario]);

  const login = useCallback(async (input: LoginInput): Promise<Usuario> => {
    const resposta = await authService.login(input);
    authStorage.salvarSessao(resposta);
    setUsuario(resposta.usuario);
    return resposta.usuario;
  }, []);

  const cadastrar = useCallback(async (input: CadastroClienteInput): Promise<Usuario> => {
    const resposta = await authService.cadastrar(input);
    authStorage.salvarSessao(resposta);
    setUsuario(resposta.usuario);
    return resposta.usuario;
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = authStorage.obterRefreshToken();
    authStorage.limpar();
    setUsuario(null);

    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch {
        // Sessão já encerrada localmente.
      }
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        carregando,
        estaAutenticado: usuario !== null,
        login,
        cadastrar,
        logout,
        atualizarUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
