import { ArrowRight, CheckCircle2, Clock, RefreshCw, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTema } from '../hooks/useTema';
import { BaseLayout } from '../layouts/BaseLayout';

export function HomePage() {
  const { configuracao, carregando, apiConectada, recarregar } = useTema();
  const { usuario } = useAuth();

  return (
    <BaseLayout>
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-secundaria text-xs font-semibold tracking-wider uppercase">
              Identidade White-Label
            </span>

            {carregando ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-600">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Conectando à API...
              </span>
            ) : apiConectada ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                API conectada
              </span>
            ) : (
              <button
                type="button"
                onClick={() => void recarregar()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100"
              >
                <WifiOff className="h-3.5 w-3.5" />
                API indisponível — tentar novamente
              </button>
            )}
          </div>

          <h1 className="text-primaria text-2xl font-bold tracking-tight sm:text-3xl">
            {configuracao.nome}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Autenticação com verificação de e-mail e recuperação de senha prontas. Acesse sua conta
            ou crie seu cadastro para acompanhar as próximas etapas de catálogo e agendamento.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {usuario ? (
              <Link
                to={usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta'}
                className="bg-primaria inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              >
                {usuario.perfil === 'Barbeiro' ? 'Abrir Painel do Barbeiro' : 'Ir para Minha Conta'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/cadastro"
                  className="bg-primaria inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
                >
                  Criar conta
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
                >
                  Já tenho conta
                </Link>
              </>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-neutral-100 pt-5 text-xs text-neutral-600 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-lg bg-neutral-50 px-3 py-2.5">
              <Clock className="text-secundaria h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium text-neutral-900">Grade</p>
                <p>{configuracao.intervaloGradeMinutos} min</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-neutral-50 px-3 py-2.5">
              <span
                className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: configuracao.corPrimaria }}
              />
              <div>
                <p className="font-medium text-neutral-900">Cor primária</p>
                <p>{configuracao.corPrimaria}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-neutral-50 px-3 py-2.5">
              <span
                className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: configuracao.corSecundaria }}
              />
              <div>
                <p className="font-medium text-neutral-900">Cor secundária</p>
                <p>{configuracao.corSecundaria}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </BaseLayout>
  );
}
