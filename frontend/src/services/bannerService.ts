import type { BannerInput, BannerPromocional } from '../types/catalogo';
import { api } from './api';

export const bannerService = {
  async obterPublicos(): Promise<BannerPromocional[]> {
    const { data } = await api.get<BannerPromocional[]>('/api/banner/publicos');
    return data;
  },

  async obterTodos(): Promise<BannerPromocional[]> {
    const { data } = await api.get<BannerPromocional[]>('/api/banner');
    return data;
  },

  async adicionar(input: BannerInput): Promise<{ id: number; mensagem: string }> {
    const { data } = await api.post<{ id: number; mensagem: string }>('/api/banner', input);
    return data;
  },

  async atualizar(id: number, input: BannerInput): Promise<void> {
    await api.put(`/api/banner/${id}`, input);
  },

  async excluir(id: number): Promise<void> {
    await api.delete(`/api/banner/${id}`);
  },
};
