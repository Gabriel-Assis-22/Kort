import { LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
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
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="mb-6">
            <h1 className="text-primaria text-2xl font-bold tracking-tight">Entrar</h1>
            <p className="mt-1 text-sm text-neutral-600">Acesse sua conta para acompanhar ou gerenciar agendamentos.</p>
          </div>

          {erro && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {erro}
            </div>
          )}

          <form onSubmit={aoEnviar} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-neutral-700">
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
                className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="senha" className="block text-sm font-medium text-neutral-700">
                  Senha
                </label>
                <Link to="/esqueci-senha" className="text-secundaria text-xs font-medium hover:underline">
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
                className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="bg-primaria flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {enviando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-neutral-600">
            Ainda não tem conta?{' '}
            <Link to="/cadastro" className="text-secundaria font-semibold hover:underline">
              Cadastre-se
            </Link>
          </p>
        </div>
      </div>
    </BaseLayout>
  );
}
