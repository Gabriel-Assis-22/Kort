import { LogOut, Scissors, Shield, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTema } from '../hooks/useTema';

export function BaseLayout({ children }: { children: ReactNode }) {
  const { configuracao } = useTema();
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  async function aoSair() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <header className="bg-primaria text-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="flex items-center gap-3">
            {configuracao.logoUrl ? (
              <img
                src={configuracao.logoUrl}
                alt={configuracao.nome}
                className="h-9 w-9 rounded-lg object-cover ring-1 ring-white/20"
              />
            ) : (
              <span className="bg-secundaria flex h-9 w-9 items-center justify-center rounded-lg text-white">
                <Scissors className="h-5 w-5" />
              </span>
            )}
            <span className="text-lg font-semibold tracking-tight">{configuracao.nome}</span>
          </Link>

          <nav className="flex items-center gap-2 text-sm">
            {usuario ? (
              <>
                <Link
                  to={usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta'}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  {usuario.perfil === 'Barbeiro' ? (
                    <Shield className="h-3.5 w-3.5" />
                  ) : (
                    <User className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">{usuario.nome.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void aoSair()}
                  title="Sair"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/10"
                >
                  Entrar
                </Link>
                <Link
                  to="/cadastro"
                  className="bg-secundaria rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
                >
                  Criar conta
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-10">{children}</main>

      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-4 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <span>{configuracao.nome}</span>
          <span>
            {configuracao.endereco ?? 'Agendamento e gestão para barbearia'}
            {configuracao.telefoneContato ? ` · ${configuracao.telefoneContato}` : ''}
          </span>
        </div>
      </footer>
    </div>
  );
}
