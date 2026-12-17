import { Bell, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { criarConexaoBarbeiro } from '../../services/signalrService';
import type { EventoNotificacao, PayloadAlertaTempoReal } from '../../types/notificacao';
import { ModalFechamentoAtendimento, type AlvoFechamento } from './ModalFechamentoAtendimento';

export const EVENTO_AGENDA_ATUALIZADA = 'kort:agenda-atualizada';

export function MonitorTempoRealBarbeiro() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [toasts, setToasts] = useState<Array<{ id: string; evento: EventoNotificacao }>>([]);
  const [alvoFechamento, setAlvoFechamento] = useState<AlvoFechamento | null>(null);

  useEffect(() => {
    if (usuario?.perfil !== 'Barbeiro') return;
    let ativo = true;

    const conexao = criarConexaoBarbeiro();

    conexao.on('EventoAlerta', (payload: PayloadAlertaTempoReal) => {
      if (!ativo) return;
      const ev = payload.evento;

      window.dispatchEvent(new CustomEvent(EVENTO_AGENDA_ATUALIZADA, { detail: ev }));

      if (ev.tipo === 'PosAtendimento' && ev.agendamentoId && ev.valorPrevisto !== null) {
        setAlvoFechamento({
          agendamentoId: ev.agendamentoId,
          clienteNome: ev.clienteNome ?? 'Cliente',
          servicosResumo: ev.servicosResumo ?? 'Atendimento',
          valorPrevisto: ev.valorPrevisto,
          valorTaxaPaga: ev.valorTaxaPaga ?? 0,
        });
      }

      if (ev.tipo !== 'AtualizacaoAgenda') {
        const toastId = `${ev.tipo}-${ev.ocorridoEmUtc}-${Math.random().toString(36).slice(2, 6)}`;
        setToasts((atuais) => [{ id: toastId, evento: ev }, ...atuais].slice(0, 3));
        window.setTimeout(() => {
          if (ativo) setToasts((atuais) => atuais.filter((t) => t.id !== toastId));
        }, 8000);
      }
    });

    void conexao.start().catch(() => {
      // Reconexão automática cuidará de retomar quando a API estiver acessível.
    });

    return () => {
      ativo = false;
      void conexao.stop();
    };
  }, [usuario?.perfil]);

  return (
    <>
      {toasts.length > 0 && (
        <div className="fixed right-4 bottom-4 z-40 flex w-full max-w-sm flex-col gap-2.5 pl-4">
          {toasts.map(({ id, evento }) => (
            <div
              key={id}
              className="kort-card flex items-start gap-3 rounded-2xl p-4 shadow-2xl"
              style={{ borderColor: 'var(--cor-destaque-legivel)' }}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
              >
                <Bell className="h-4 w-4" />
              </span>
              <button
                type="button"
                onClick={() => {
                  setToasts((a) => a.filter((t) => t.id !== id));
                  if (evento.urlDestino) navigate(evento.urlDestino);
                }}
                className="min-w-0 flex-1 cursor-pointer text-left"
              >
                <p className="text-xs font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {evento.titulo}
                </p>
                <p className="mt-0.5 text-xs leading-snug" style={{ color: 'var(--cor-texto-suave)' }}>
                  {evento.mensagem}
                </p>
              </button>
              <button
                type="button"
                onClick={() => setToasts((a) => a.filter((t) => t.id !== id))}
                className="shrink-0 cursor-pointer opacity-60 hover:opacity-100"
                aria-label="Dispensar alerta"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {alvoFechamento && (
        <ModalFechamentoAtendimento
          alvo={alvoFechamento}
          aoFechar={() => setAlvoFechamento(null)}
          aoConcluir={() => {
            setAlvoFechamento(null);
            window.dispatchEvent(new CustomEvent(EVENTO_AGENDA_ATUALIZADA));
          }}
        />
      )}
    </>
  );
}
