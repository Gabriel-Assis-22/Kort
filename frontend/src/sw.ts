import { clientsClaim } from 'workbox-core';
import { precacheAndRoute, type PrecacheEntry } from 'workbox-precaching';

declare let self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<PrecacheEntry | string>;
};

interface NotificationOptionsEstendidas extends NotificationOptions {
  actions?: Array<{ action: string; title: string }>;
  renotify?: boolean;
  vibrate?: number[];
}

interface PayloadPush {
  tipo?: string;
  titulo?: string;
  mensagem?: string;
  url?: string;
  agendamentoId?: number | null;
  tag?: string;
}

self.skipWaiting();
clientsClaim();
precacheAndRoute(self.__WB_MANIFEST);

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let payload: PayloadPush;
  try {
    payload = event.data.json() as PayloadPush;
  } catch {
    payload = { titulo: 'Kort', mensagem: event.data.text() };
  }

  const ehPosAtendimento = payload.tipo === 'PosAtendimento';
  const urlDestino = payload.url ?? '/admin/agenda';

  const opcoes: NotificationOptionsEstendidas = {
    body: payload.mensagem ?? 'Você tem uma nova atualização.',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: payload.tag ?? `kort-${Date.now()}`,
    renotify: true,
    requireInteraction: ehPosAtendimento,
    data: { url: urlDestino, tipo: payload.tipo, agendamentoId: payload.agendamentoId },
    // Android Chrome/Edge exibem o botão inline; Safari iOS ignora actions e abre data.url ao tocar.
    actions: ehPosAtendimento
      ? [
          { action: 'fechar', title: 'Confirmar / Ajustar' },
          { action: 'abrir', title: 'Ver agenda' },
        ]
      : undefined,
  };

  event.waitUntil(self.registration.showNotification(payload.titulo ?? 'Kort', opcoes));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const dados = (event.notification.data ?? {}) as {
    url?: string;
    agendamentoId?: number | null;
  };

  let destino = dados.url ?? '/admin/agenda';
  if (event.action === 'abrir') {
    destino = '/admin/agenda';
  } else if (event.action === 'fechar' && dados.agendamentoId) {
    destino = `/admin/agenda?fechar=${dados.agendamentoId}`;
  }

  const urlAbsoluta = new URL(destino, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      for (const janela of janelas) {
        if (janela.url.startsWith(self.location.origin) && 'focus' in janela) {
          return janela.navigate(urlAbsoluta).then(() => janela.focus());
        }
      }
      return self.clients.openWindow(urlAbsoluta);
    }),
  );
});
