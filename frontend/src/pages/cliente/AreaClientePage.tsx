import { AlertTriangle, CheckCircle2, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ChapeuBucket } from '../../components/artes';
import { useAuth } from '../../hooks/useAuth';
import { BaseLayout } from '../../layouts/BaseLayout';

export function AreaClientePage() {
  const { usuario } = useAuth();

  return (
    <BaseLayout>
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="kort-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--cor-destaque)', color: 'var(--cor-destaque-texto)' }}
              >
                <User className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  {usuario?.nome}
                </h1>
                <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                  {usuario?.email}
                </p>
              </div>
            </div>

            {usuario?.emailVerificado ? (
              <span className="kort-card-suave inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-emerald-500">
                <CheckCircle2 className="h-3.5 w-3.5" />
                E-mail verificado
              </span>
            ) : (
              <span className="kort-card-suave inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-amber-500">
                <AlertTriangle className="h-3.5 w-3.5" />
                Verificação pendente
              </span>
            )}
          </div>

          {!usuario?.emailVerificado && (
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-400 sm:flex-row sm:items-center">
              <span>Confirme seu e-mail para liberar a reserva de horários.</span>
              <Link
                to="/verificacao-pendente"
                className="kort-btn-destaque inline-flex shrink-0 items-center justify-center rounded-lg px-3.5 py-2 text-xs font-semibold"
              >
                Confirmar agora
              </Link>
            </div>
          )}

          <div
            className="mt-6 flex items-center justify-between gap-4 pt-5 text-sm"
            style={{ borderTop: '1px solid var(--cor-borda)', color: 'var(--cor-texto-suave)' }}
          >
            <div>
              <p className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                WhatsApp: {usuario?.telefoneWhatsApp}
              </p>
              <p className="mt-1">
                O catálogo de serviços, escolha de horários e histórico de agendamentos serão liberados
                nas Fases 3B e 4.
              </p>
            </div>
            <ChapeuBucket compacto className="hidden h-12 w-20 shrink-0 opacity-80 sm:block" />
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
