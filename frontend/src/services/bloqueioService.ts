import type { BloqueioHorario, BloqueioHorarioInput } from '../types/catalogo';
import { api } from './api';

export const bloqueioService = {
  async obterTodos(apenasFuturos = false): Promise<BloqueioHorario[]> {
    const { data } = await api.get<BloqueioHorario[]>('/api/bloqueio', {
      params: { apenasFuturos },
    });
    return data;
  },

  async adicionar(input: BloqueioHorarioInput): Promise<{ id: number; mensagem: string }> {
    const { data } = await api.post<{ id: number; mensagem: string }>('/api/bloqueio', input);
    return data;
  },

  async atualizar(id: number, input: BloqueioHorarioInput): Promise<void> {
    await api.put(`/api/bloqueio/${id}`, input);
  },

  async excluir(id: number): Promise<void> {
    await api.delete(`/api/bloqueio/${id}`);
  },
};
