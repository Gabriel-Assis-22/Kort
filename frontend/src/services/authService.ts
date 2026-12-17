import type {
  AuthResposta,
  CadastroClienteInput,
  LoginInput,
  MensagemResposta,
  Usuario,
} from '../types/auth';
import { api } from './api';

export const authService = {
  async cadastrar(input: CadastroClienteInput): Promise<AuthResposta> {
    const { data } = await api.post<AuthResposta>('/api/auth/cadastro', input);
    return data;
  },

  async login(input: LoginInput): Promise<AuthResposta> {
    const { data } = await api.post<AuthResposta>('/api/auth/login', input);
    return data;
  },

  async renovar(refreshToken: string): Promise<AuthResposta> {
    const { data } = await api.post<AuthResposta>('/api/auth/refresh', { refreshToken });
    return data;
  },

  async logout(refreshToken: string): Promise<void> {
    await api.post('/api/auth/logout', { refreshToken });
  },

  async verificarEmail(token: string): Promise<MensagemResposta> {
    const { data } = await api.post<MensagemResposta>('/api/auth/verificar-email', { token });
    return data;
  },

  async reenviarVerificacao(email: string): Promise<MensagemResposta> {
    const { data } = await api.post<MensagemResposta>('/api/auth/reenviar-verificacao', { email });
    return data;
  },

  async esqueciSenha(email: string): Promise<MensagemResposta> {
    const { data } = await api.post<MensagemResposta>('/api/auth/esqueci-senha', { email });
    return data;
  },

  async redefinirSenha(token: string, novaSenha: string): Promise<MensagemResposta> {
    const { data } = await api.post<MensagemResposta>('/api/auth/redefinir-senha', {
      token,
      novaSenha,
    });
    return data;
  },

  async obterMe(): Promise<Usuario> {
    const { data } = await api.get<Usuario>('/api/auth/me');
    return data;
  },
};
