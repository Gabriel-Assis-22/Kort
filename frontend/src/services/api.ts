import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { AuthResposta } from '../types/auth';
import { authStorage, EVENTO_SESSAO_EXPIRADA } from './authStorage';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface ConfigComRetry extends InternalAxiosRequestConfig {
  _tentativaRefresh?: boolean;
}

let promessaRefresh: Promise<string | null> | null = null;

async function executarRefreshToken(): Promise<string | null> {
  const refreshToken = authStorage.obterRefreshToken();
  if (!refreshToken) return null;

  try {
    const { data } = await axios.post<AuthResposta>(
      `${baseURL}/api/auth/refresh`,
      { refreshToken },
      { timeout: 15000, headers: { 'Content-Type': 'application/json' } },
    );
    authStorage.salvarSessao(data);
    return data.accessToken;
  } catch {
    authStorage.limpar();
    window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    return null;
  }
}

api.interceptors.request.use((config) => {
  const token = authStorage.obterAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (erro: AxiosError) => {
    const config = erro.config as ConfigComRetry | undefined;
    const url = config?.url ?? '';

    const ehRotaAuthPublica =
      url.includes('/api/auth/login') ||
      url.includes('/api/auth/cadastro') ||
      url.includes('/api/auth/refresh');

    if (erro.response?.status === 401 && config && !config._tentativaRefresh && !ehRotaAuthPublica) {
      config._tentativaRefresh = true;

      if (!promessaRefresh) {
        promessaRefresh = executarRefreshToken().finally(() => {
          promessaRefresh = null;
        });
      }

      const novoToken = await promessaRefresh;
      if (novoToken) {
        config.headers.Authorization = `Bearer ${novoToken}`;
        return api(config);
      }
    }

    return Promise.reject(erro);
  },
);

export function extrairMensagemErro(erro: unknown, padrao = 'Não foi possível concluir a operação.'): string {
  if (axios.isAxiosError(erro)) {
    const data = erro.response?.data as
      | { mensagem?: string; Mensagem?: string; errors?: Record<string, string[]> }
      | undefined;

    if (data?.mensagem) return data.mensagem;
    if (data?.Mensagem) return data.Mensagem;

    if (data?.errors) {
      const primeira = Object.values(data.errors).flat()[0];
      if (primeira) return primeira;
    }
  }
  return padrao;
}
