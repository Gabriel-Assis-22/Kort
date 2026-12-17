import type { ResultadoExclusaoServico, Servico, ServicoInput } from '../types/catalogo';
import { api } from './api';

export const servicoService = {
  async obterPublicos(): Promise<Servico[]> {
    const { data } = await api.get<Servico[]>('/api/servico/publicos');
    return data;
  },

  async obterTodos(): Promise<Servico[]> {
    const { data } = await api.get<Servico[]>('/api/servico');
    return data;
  },

  async adicionar(input: ServicoInput): Promise<{ id: number; mensagem: string }> {
    const { data } = await api.post<{ id: number; mensagem: string }>('/api/servico', input);
    return data;
  },

  async atualizar(id: number, input: ServicoInput): Promise<void> {
    await api.put(`/api/servico/${id}`, input);
  },

  async excluir(id: number): Promise<ResultadoExclusaoServico> {
    const { data } = await api.delete<ResultadoExclusaoServico>(`/api/servico/${id}`);
    return data;
  },
};
