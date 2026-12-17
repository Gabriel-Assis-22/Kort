import { Bell, BellOff, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { extrairMensagemErro } from '../../services/api';
import { pushService, pushSuportadoNoNavegador } from '../../services/pushService';

export function BotaoWebPush() {
  const [suportado] = useState(pushSuportadoNoNavegador);
  const [inscrito, setInscrito] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    if (!suportado) return;
    void pushService.estaInscrito().then(setInscrito).catch(() => setInscrito(false));
  }, [suportado]);

  if (!suportado) return null;

  async function alternar() {
    setOcupado(true);
    setAviso(null);
    try {
      if (inscrito) {
        await pushService.desativar();
        setInscrito(false);
        setAviso('Alertas Push desativados neste dispositivo.');
      } else {
        await pushService.ativar();
        setInscrito(true);
        setAviso('Alertas Push ativados!');
      }
      window.setTimeout(() => setAviso(null), 4000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : extrairMensagemErro(err, 'Erro ao configurar Web Push.');
      setAviso(msg);
      window.setTimeout(() => setAviso(null), 6000);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="relative flex flex-col items-end">
      <button
        type="button"
        disabled={ocupado}
        onClick={() => void alternar()}
        title={inscrito ? 'Desativar notificações push neste dispositivo' : 'Ativar notificações push neste dispositivo'}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-60 ${
          inscrito ? 'kort-btn-contorno text-emerald-500' : 'kort-btn-contorno'
        }`}
      >
        {ocupado ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : inscrito ? (
          <Bell className="h-3.5 w-3.5" />
        ) : (
          <BellOff className="h-3.5 w-3.5" />
        )}
        <span className="hidden sm:inline">{inscrito ? 'Push ativo' : 'Ativar alertas'}</span>
      </button>

      {aviso && (
        <div className="kort-card absolute top-11 right-0 z-40 w-64 rounded-xl px-3 py-2 text-xs shadow-lg" style={{ color: 'var(--cor-texto)' }}>
          {aviso}
        </div>
      )}
    </div>
  );
}
