import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { BaseLayout } from '../../layouts/BaseLayout';

export function PainelBarbeiroPage() {
  const { usuario } = useAuth();

  return (
    <BaseLayout>
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="bg-secundaria flex h-11 w-11 items-center justify-center rounded-xl text-white">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-primaria text-xl font-bold">Painel do Barbeiro</h1>
              <p className="text-sm text-neutral-600">
                Conectado como <strong>{usuario?.nome}</strong> ({usuario?.email})
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-neutral-600">
            Acesso administrativo autenticado e protegido por perfil <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">Barbeiro</code>.
            Na Fase 3 serão habilitados aqui os módulos de Configurações White-Label, Banners, Serviços,
            Expediente Semanal e Bloqueios de Horário.
          </p>
        </div>
      </div>
    </BaseLayout>
  );
}
