import type { OfertaEncaixePublica, ResultadoRespostaEncaixe } from '../types/encaixe';
import { api } from './api';

export const encaixeService = {
  async obterPorToken(token: string): Promise<OfertaEncaixePublica> {
    const { data } = await api.get<OfertaEncaixePublica>(`/api/encaixe/${encodeURIComponent(token)}`);
    return data;
  },

  async aceitar(token: string): Promise<ResultadoRespostaEncaixe> {
    const { data } = await api.post<ResultadoRespostaEncaixe>(`/api/encaixe/${encodeURIComponent(token)}/aceitar`);
    return data;
  },

  async recusar(token: string): Promise<ResultadoRespostaEncaixe> {
    const { data } = await api.post<ResultadoRespostaEncaixe>(`/api/encaixe/${encodeURIComponent(token)}/recusar`);
    return data;
  },
};
