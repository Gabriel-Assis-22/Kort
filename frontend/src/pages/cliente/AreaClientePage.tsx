import { AlertTriangle, CheckCircle2, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { BaseLayout } from '../../layouts/BaseLayout';

export function AreaClientePage() {
  const { usuario } = useAuth();

  return (
    <BaseLayout>
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="bg-primaria flex h-11 w-11 items-center justify-center rounded-xl text-white">
                <User className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-primaria text-xl font-bold">{usuario?.nome}</h1>
                <p className="text-sm text-neutral-600">{usuario?.email}</p>
              </div>
            </div>

            {usuario?.emailVerificado ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                E-mail verificado
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                Verificação pendente
              </span>
            )}
          </div>

          {!usuario?.emailVerificado && (
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center">
              <span>Confirme seu e-mail para liberar a reserva de horários.</span>
              <Link
                to="/verificacao-pendente"
                className="bg-primaria inline-flex shrink-0 items-center justify-center rounded-lg px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                Confirmar agora
              </Link>
            </div>
          )}

          <div className="mt-6 border-t border-neutral-100 pt-5 text-sm text-neutral-600">
            <p className="font-medium text-neutral-900">WhatsApp cadastrado: {usuario?.telefoneWhatsApp}</p>
            <p className="mt-1">
              O catálogo de serviços, seleção de horários e histórico de agendamentos serão liberados nas
              Fases 3 e 4.
            </p>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
