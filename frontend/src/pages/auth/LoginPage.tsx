import { LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ChapeuBucket } from '../../components/artes';
import { useAuth } from '../../hooks/useAuth';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';

export function LoginPage() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  if (usuario) {
    if (usuario.perfil === 'Barbeiro') return <Navigate to="/admin" replace />;
    return <Navigate to={usuario.emailVerificado ? '/minha-conta' : '/verificacao-pendente'} replace />;
  }

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);

    try {
      const autenticado = await login({ email, senha });
      if (autenticado.perfil === 'Barbeiro') {
        navigate('/admin', { replace: true });
      } else {
        navigate(autenticado.emailVerificado ? '/minha-conta' : '/verificacao-pendente', { replace: true });
      }
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível fazer login.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="kort-card rounded-2xl p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-start gap-2">
            <ChapeuBucket compacto className="h-9 w-14" />
            <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
              Entrar
            </h1>
            <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
              Acesse sua conta para acompanhar ou gerenciar agendamentos.
            </p>
          </div>

          {erro && (
            <div className="mb-4 rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
              {erro}
            </div>
          )}

          <form onSubmit={aoEnviar} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                E-mail
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="kort-input"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="senha" className="block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                  Senha
                </label>
                <Link
                  to="/esqueci-senha"
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--cor-destaque-legivel)' }}
                >
                  Esqueci minha senha
                </Link>
              </div>
              <input
                id="senha"
                type="password"
                required
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Sua senha"
                className="kort-input"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="kort-btn-destaque flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {enviando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Ainda não tem conta?{' '}
            <Link to="/cadastro" className="font-semibold hover:underline" style={{ color: 'var(--cor-destaque-legivel)' }}>
              Cadastre-se
            </Link>
          </p>
        </div>
      </div>
    </BaseLayout>
  );
}
