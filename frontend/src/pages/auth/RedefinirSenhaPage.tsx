import { CheckCircle2, LockKeyhole } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';
import { authService } from '../../services/authService';

export function RedefinirSenhaPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!token) {
      setErro('Link de redefinição inválido ou incompleto.');
      return;
    }

    if (novaSenha.length < 6) {
      setErro('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas informadas não conferem.');
      return;
    }

    setEnviando(true);
    try {
      const resp = await authService.redefinirSenha(token, novaSenha);
      setSucesso(resp.mensagem);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível redefinir sua senha.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
          {sucesso ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
              <h1 className="text-primaria mt-4 text-xl font-bold">Senha atualizada!</h1>
              <p className="mt-2 text-sm text-neutral-600">{sucesso}</p>
              <Link
                to="/login"
                className="bg-primaria mt-6 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              >
                Ir para o login
              </Link>
            </div>
          ) : (
            <>
              <div className="bg-secundaria/15 text-secundaria mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl">
                <LockKeyhole className="h-6 w-6" />
              </div>

              <h1 className="text-primaria text-2xl font-bold tracking-tight">Nova senha</h1>
              <p className="mt-1 text-sm text-neutral-600">
                Defina uma nova senha para sua conta. Todas as sessões anteriores serão encerradas.
              </p>

              {!token && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
                  Token ausente na URL. Solicite um novo link de recuperação.
                </div>
              )}

              {erro && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {erro}
                </div>
              )}

              <form onSubmit={aoEnviar} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="novaSenha" className="mb-1 block text-sm font-medium text-neutral-700">
                    Nova senha
                  </label>
                  <input
                    id="novaSenha"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    placeholder="Mínimo de 6 caracteres"
                    className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
                  />
                </div>

                <div>
                  <label htmlFor="confirmarSenha" className="mb-1 block text-sm font-medium text-neutral-700">
                    Confirmar nova senha
                  </label>
                  <input
                    id="confirmarSenha"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enviando || !token}
                  className="bg-primaria w-full cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
                >
                  {enviando ? 'Salvando...' : 'Redefinir senha'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </BaseLayout>
  );
}
