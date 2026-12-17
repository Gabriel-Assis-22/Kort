import type {
  Agendamento,
  CriarAgendamentoInput,
  DisponibilidadeResposta,
  ResultadoCancelamento,
  StatusAgendamento,
} from '../types/agendamento';
import { api } from './api';

export const agendamentoService = {
  async obterDisponibilidade(data: string, servicoIds: number[]): Promise<DisponibilidadeResposta> {
    const params = new URLSearchParams();
    params.set('data', data);
    for (const id of servicoIds) {
      params.append('servicoIds', String(id));
    }
    const { data: resposta } = await api.get<DisponibilidadeResposta>('/api/agendamento/disponibilidade', {
      params,
    });
    return resposta;
  },

  async criar(input: CriarAgendamentoInput): Promise<Agendamento> {
    const { data } = await api.post<Agendamento>('/api/agendamento', input);
    return data;
  },

  async obterPorId(id: number): Promise<Agendamento> {
    const { data } = await api.get<Agendamento>(`/api/agendamento/${id}`);
    return data;
  },

  async obterMeus(): Promise<Agendamento[]> {
    const { data } = await api.get<Agendamento[]>('/api/agendamento/meus');
    return data;
  },

  async obterTodos(filtros?: {
    dataInicio?: string;
    dataFim?: string;
    status?: StatusAgendamento | '';
  }): Promise<Agendamento[]> {
    const params: Record<string, string> = {};
    if (filtros?.dataInicio) params.dataInicio = filtros.dataInicio;
    if (filtros?.dataFim) params.dataFim = filtros.dataFim;
    if (filtros?.status) params.status = filtros.status;

    const { data } = await api.get<Agendamento[]>('/api/agendamento', { params });
    return data;
  },

  async confirmarTaxa(id: number): Promise<Agendamento> {
    const { data } = await api.post<Agendamento>(`/api/agendamento/${id}/confirmar-taxa`);
    return data;
  },

  async recusarTaxa(id: number): Promise<Agendamento> {
    const { data } = await api.post<Agendamento>(`/api/agendamento/${id}/recusar-taxa`);
    return data;
  },

  async atualizarStatus(id: number, status: StatusAgendamento): Promise<Agendamento> {
    const { data } = await api.patch<Agendamento>(`/api/agendamento/${id}/status`, { status });
    return data;
  },

  async cancelar(id: number): Promise<ResultadoCancelamento> {
    const { data } = await api.post<ResultadoCancelamento>(`/api/agendamento/${id}/cancelar`);
    return data;
  },

  async atualizarObservacao(id: number, observacaoCliente: string | null): Promise<Agendamento> {
    const { data } = await api.patch<Agendamento>(`/api/agendamento/${id}/observacao`, {
      observacaoCliente,
    });
    return data;
  },
};
