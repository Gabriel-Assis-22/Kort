import { HubConnectionBuilder, LogLevel, type HubConnection } from '@microsoft/signalr';
import { authStorage } from './authStorage';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

export function criarConexaoBarbeiro(): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(`${baseURL}/hubs/kort`, {
      accessTokenFactory: () => authStorage.obterAccessToken() ?? '',
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000, 20000])
    .configureLogging(LogLevel.Warning)
    .build();
}

export function criarConexaoTv(tvToken: string): HubConnection {
  const url = `${baseURL}/hubs/kort?tvToken=${encodeURIComponent(tvToken)}`;
  return new HubConnectionBuilder()
    .withUrl(url)
    .withAutomaticReconnect([0, 2000, 5000, 10000, 20000, 30000])
    .configureLogging(LogLevel.Warning)
    .build();
}
