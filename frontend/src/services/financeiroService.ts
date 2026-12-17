import type { StatusPagamento } from '../types/agendamento';
import type {
  BaixarFiadoInput,
  DashboardFinanceiro,
  FecharAtendimentoInput,
  FiadoResumo,
  LancamentoFinanceiro,
} from '../types/financeiro';
import { api } from './api';

export const financeiroService = {
  async obterDashboard(filtros?: {
    periodo?: 'diario' | 'semanal' | 'mensal';
    dataInicio?: string;
    dataFim?: string;
  }): Promise<DashboardFinanceiro> {
    const params: Record<string, string> = {};
    if (filtros?.dataInicio && filtros?.dataFim) {
      params.dataInicio = filtros.dataInicio;
      params.dataFim = filtros.dataFim;
    } else if (filtros?.periodo) {
      params.periodo = filtros.periodo;
    }
    const { data } = await api.get<DashboardFinanceiro>('/api/financeiro/dashboard', { params });
    return data;
  },

  async obterLancamentos(filtros?: {
    dataInicio?: string;
    dataFim?: string;
    status?: StatusPagamento | '';
  }): Promise<LancamentoFinanceiro[]> {
    const params: Record<string, string> = {};
    if (filtros?.dataInicio) params.dataInicio = filtros.dataInicio;
    if (filtros?.dataFim) params.dataFim = filtros.dataFim;
    if (filtros?.status) params.status = filtros.status;

    const { data } = await api.get<LancamentoFinanceiro[]>('/api/financeiro/lancamentos', { params });
    return data;
  },

  async obterFiados(): Promise<FiadoResumo> {
    const { data } = await api.get<FiadoResumo>('/api/financeiro/fiado');
    return data;
  },

  async fecharAtendimento(agendamentoId: number, input: FecharAtendimentoInput): Promise<LancamentoFinanceiro> {
    const { data } = await api.post<LancamentoFinanceiro>(`/api/financeiro/fechar/${agendamentoId}`, input);
    return data;
  },

  async baixarFiado(lancamentoId: number, input: BaixarFiadoInput): Promise<LancamentoFinanceiro> {
    const { data } = await api.post<LancamentoFinanceiro>(`/api/financeiro/fiado/${lancamentoId}/baixar`, input);
    return data;
  },
};
