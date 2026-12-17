import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';
import { authService } from '../../services/authService';

export function VerificarEmailPage() {
  const [searchParams] = useSearchParams();
  const { usuario, atualizarUsuario } = useAuth();
  const executadoRef = useRef(false);

  const [estado, setEstado] = useState<'carregando' | 'sucesso' | 'erro'>('carregando');
  const [mensagem, setMensagem] = useState('Validando seu link de confirmação...');

  useEffect(() => {
    if (executadoRef.current) return;
    executadoRef.current = true;

    const token = searchParams.get('token')?.trim();
    if (!token) {
      setEstado('erro');
      setMensagem('Token de verificação ausente na URL.');
      return;
    }

    const confirmar = async () => {
      try {
        const resp = await authService.verificarEmail(token);
        await atualizarUsuario();
        setEstado('sucesso');
        setMensagem(resp.mensagem);
      } catch (err) {
        setEstado('erro');
        setMensagem(extrairMensagemErro(err, 'Link de verificação inválido ou expirado.'));
      }
    };

    void confirmar();
  }, [searchParams, atualizarUsuario]);

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-xs sm:p-8">
          {estado === 'carregando' && (
            <>
              <Loader2 className="text-secundaria mx-auto h-10 w-10 animate-spin" />
              <h1 className="text-primaria mt-4 text-xl font-bold">Confirmando e-mail</h1>
              <p className="mt-2 text-sm text-neutral-600">{mensagem}</p>
            </>
          )}

          {estado === 'sucesso' && (
            <>
              <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
              <h1 className="text-primaria mt-4 text-xl font-bold">E-mail confirmado!</h1>
              <p className="mt-2 text-sm text-neutral-600">{mensagem}</p>
              <Link
                to={usuario ? '/minha-conta' : '/login'}
                className="bg-primaria mt-6 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              >
                {usuario ? 'Ir para minha conta' : 'Fazer login'}
              </Link>
            </>
          )}

          {estado === 'erro' && (
            <>
              <XCircle className="mx-auto h-11 w-11 text-red-600" />
              <h1 className="text-primaria mt-4 text-xl font-bold">Não foi possível confirmar</h1>
              <p className="mt-2 text-sm text-neutral-600">{mensagem}</p>
              <Link
                to="/verificacao-pendente"
                className="bg-primaria mt-6 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              >
                Solicitar novo link
              </Link>
            </>
          )}
        </div>
      </div>
    </BaseLayout>
  );
}
