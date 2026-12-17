import type { ExpedienteDia, ExpedienteDiaInput } from '../types/catalogo';
import { api } from './api';

export const expedienteService = {
  async obterPublico(): Promise<ExpedienteDia[]> {
    const { data } = await api.get<ExpedienteDia[]>('/api/expediente/publico');
    return data;
  },

  async obterTodos(): Promise<ExpedienteDia[]> {
    const { data } = await api.get<ExpedienteDia[]>('/api/expediente');
    return data;
  },

  async atualizar(dias: ExpedienteDiaInput[]): Promise<ExpedienteDia[]> {
    const { data } = await api.put<ExpedienteDia[]>('/api/expediente', { dias });
    return data;
  },
};
