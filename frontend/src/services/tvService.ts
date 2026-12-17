import type { TvEstado } from '../types/notificacao';
import { api } from './api';

export const tvService = {
  async obterEstado(token: string): Promise<TvEstado> {
    const { data } = await api.get<TvEstado>('/api/tv/estado', {
      headers: { 'X-Tv-Token': token },
    });
    return data;
  },
};
