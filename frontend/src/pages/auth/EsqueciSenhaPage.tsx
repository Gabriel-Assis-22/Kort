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
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="bg-secundaria/15 text-secundaria mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl">
            <KeyRound className="h-6 w-6" />
          </div>

          <h1 className="text-primaria text-2xl font-bold tracking-tight">Recuperar senha</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Informe o e-mail da sua conta para receber um link de redefinição (válido por 30 minutos).
          </p>

          {sucesso && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              {sucesso}
            </div>
          )}

          {erro && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {erro}
            </div>
          )}

          <form onSubmit={aoEnviar} className="mt-5 space-y-4">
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

            <button
              type="submit"
              disabled={enviando}
              className="bg-primaria w-full cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              {enviando ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-neutral-600">
            Lembrou a senha?{' '}
            <Link to="/login" className="text-secundaria font-semibold hover:underline">
              Voltar para o login
            </Link>
          </p>
        </div>
      </div>
    </BaseLayout>
  );
}
