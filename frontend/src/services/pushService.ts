import { api } from './api';

function base64UrlParaUint8Array(base64Url: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const saida = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i++) {
    saida[i] = raw.charCodeAt(i);
  }
  return saida;
}

export function pushSuportadoNoNavegador(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function ehIosForaDoPwa(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua);
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
  return ios && !standalone;
}

export const pushService = {
  async obterChavePublica(): Promise<{ configurado: boolean; publicKey: string | null }> {
    const envKey = import.meta.env.VITE_VAPID_PUBLIC_KEY?.trim();
    if (envKey) return { configurado: true, publicKey: envKey };

    const { data } = await api.get<{ configurado: boolean; publicKey: string | null }>('/api/push/chave-publica');
    return data;
  },

  async estaInscrito(): Promise<boolean> {
    if (!pushSuportadoNoNavegador()) return false;
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return false;
    const sub = await reg.pushManager.getSubscription();
    return Boolean(sub);
  },

  async ativar(): Promise<string> {
    if (!pushSuportadoNoNavegador()) {
      throw new Error('Este navegador não suporta notificações Web Push.');
    }

    if (ehIosForaDoPwa()) {
      throw new Error('No iPhone/iPad, adicione o site à Tela de Início antes de ativar as notificações.');
    }

    const { configurado, publicKey } = await this.obterChavePublica();
    if (!configurado || !publicKey) {
      throw new Error('Chaves VAPID ainda não configuradas no servidor (.env).');
    }

    const permissao = await Notification.requestPermission();
    if (permissao !== 'granted') {
      throw new Error('Permissão de notificação negada no navegador.');
    }

    const registro = await navigator.serviceWorker.ready;
    const existente = await registro.pushManager.getSubscription();
    const assinatura =
      existente ??
      (await registro.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlParaUint8Array(publicKey),
      }));

    const json = assinatura.toJSON();
    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
      throw new Error('Assinatura Web Push incompleta.');
    }

    const { data } = await api.post<{ mensagem: string }>('/api/push/inscrever', {
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
    });

    return data.mensagem;
  },

  async desativar(): Promise<string> {
    if (!pushSuportadoNoNavegador()) return 'Notificações desativadas.';

    const registro = await navigator.serviceWorker.getRegistration();
    const assinatura = await registro?.pushManager.getSubscription();
    if (!assinatura) return 'Este dispositivo já estava desativado.';

    const endpoint = assinatura.endpoint;
    await assinatura.unsubscribe();

    const { data } = await api.post<{ mensagem: string }>('/api/push/remover', { endpoint });
    return data.mensagem;
  },
};
