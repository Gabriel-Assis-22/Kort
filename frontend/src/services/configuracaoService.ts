import type { ConfiguracaoPublica } from '../types/configuracao';
import { api } from './api';

export const configuracaoService = {
  async obterPublica(): Promise<ConfiguracaoPublica> {
    const { data } = await api.get<ConfiguracaoPublica>('/api/configuracao/publica');
    return data;
  },
};
