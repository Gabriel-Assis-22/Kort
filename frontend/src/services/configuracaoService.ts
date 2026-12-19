import type { ConfiguracaoAdmin, ConfiguracaoInput, ConfiguracaoPublica } from '../types/configuracao';
import { api } from './api';

export const configuracaoService = {
  async obterPublica(): Promise<ConfiguracaoPublica> {
    const { data } = await api.get<ConfiguracaoPublica>('/api/configuracao/publica');
    return data;
  },

  async obterAdmin(): Promise<ConfiguracaoAdmin> {
    const { data } = await api.get<ConfiguracaoAdmin>('/api/configuracao');
    return data;
  },

  async atualizar(input: ConfiguracaoInput): Promise<ConfiguracaoAdmin> {
    const { data } = await api.put<ConfiguracaoAdmin>('/api/configuracao', input);
    return data;
  },

  async rotacionarTvToken(pin?: string): Promise<{ tvTokenAcesso: string; mensagem: string }> {
    const { data } = await api.post<{ tvTokenAcesso: string; mensagem: string }>(
      '/api/configuracao/tv-token/rotacionar',
      pin ? { pin } : {},
    );
    return data;
  },
};
