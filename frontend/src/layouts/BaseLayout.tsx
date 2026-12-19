import { LogOut, Moon, Shield, Sun, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChapeuBucket } from '../components/artes';
import { normalizarUrlImagem } from '../utils/imagemUrl';
import { useAuth } from '../hooks/useAuth';
import { useTema } from '../hooks/useTema';

export function BaseLayout({ children }: { children: ReactNode }) {
  const { configuracao, modoTema, alternarModoTema } = useTema();
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  async function aoSair() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="kort-fundo-pagina flex min-h-screen flex-col">
      <header className="kort-header sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="group flex items-center gap-3">
            {configuracao.logoUrl ? (
              <img
                src={normalizarUrlImagem(configuracao.logoUrl)}
                alt={configuracao.nome}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-lg object-cover"
                style={{ border: '1px solid var(--cor-borda-forte)' }}
              />
            ) : (
              <span
                className="kort-card-suave flex h-9 w-11 items-center justify-center rounded-lg px-1 transition group-hover:scale-105"
                style={{ borderColor: 'var(--cor-borda-forte)' }}
              >
                <ChapeuBucket compacto className="h-6 w-full" />
              </span>
            )}
            <div className="leading-tight">
              <span
                className="font-display block text-lg font-semibold tracking-wider uppercase"
                style={{ color: 'var(--cor-texto)' }}
              >
                {configuracao.nome}
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={alternarModoTema}
              title={modoTema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              aria-label={modoTema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              className="kort-btn-contorno inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg"
            >
              {modoTema === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {usuario ? (
              <>
                <Link
                  to={usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta'}
                  className="kort-btn-contorno inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
                >
                  {usuario.perfil === 'Barbeiro' ? (
                    <Shield className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  ) : (
                    <User className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  )}
                  <span className="hidden sm:inline">{usuario.nome.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void aoSair()}
                  title="Sair"
                  aria-label="Sair"
                  className="kort-btn-contorno inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="kort-btn-contorno inline-flex h-9 items-center rounded-lg px-3.5 text-xs font-semibold"
                >
                  Entrar
                </Link>
                <Link
                  to="/cadastro"
                  className="kort-btn-destaque inline-flex h-9 items-center rounded-lg px-3.5 text-xs font-semibold"
                >
                  Criar conta
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </main>

      <footer
        className="relative z-10 mt-auto"
        style={{
          backgroundColor: 'var(--cor-fundo-alt)',
          borderTop: '1px solid var(--cor-borda)',
        }}
      >
        <div
          className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs sm:flex-row sm:items-center sm:px-6"
          style={{ color: 'var(--cor-texto-suave)' }}
        >
          <div className="flex items-center gap-2.5">
            <ChapeuBucket compacto className="h-5 w-7" />
            <span className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
              {configuracao.nome}
            </span>
          </div>
          <span>
            {configuracao.endereco ?? 'Agendamento e gestão para barbearia'}
            {configuracao.telefoneContato ? ` · ${configuracao.telefoneContato}` : ''}
          </span>
        </div>
      </footer>
    </div>
  );
}
