import { KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';
import { authService } from '../../services/authService';

export function EsqueciSenhaPage() {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setSucesso(null);
    setEnviando(true);

    try {
      const resp = await authService.esqueciSenha(email);
      setSucesso(resp.mensagem);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível processar a solicitação.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="kort-card rounded-2xl p-6 sm:p-8">
          <div
            className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
          >
            <KeyRound className="h-6 w-6" />
          </div>

          <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
            Recuperar senha
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Informe o e-mail da sua conta para receber um link de redefinição (válido por 30 minutos).
          </p>

          {sucesso && (
            <div className="mt-4 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-400">
              {sucesso}
            </div>
          )}

          {erro && (
            <div className="mt-4 rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
              {erro}
            </div>
          )}

          <form onSubmit={aoEnviar} className="mt-5 space-y-4">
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

            <button
              type="submit"
              disabled={enviando}
              className="kort-btn-destaque w-full cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {enviando ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Lembrou a senha?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--cor-destaque-legivel)' }}>
              Voltar para o login
            </Link>
          </p>
        </div>
      </div>
    </BaseLayout>
  );
}
