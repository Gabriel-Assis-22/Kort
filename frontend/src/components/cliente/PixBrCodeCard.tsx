import { Check, Clock, Copy, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { formatarMoeda } from '../../utils/formatadores';

interface PixBrCodeCardProps {
  agendamentoId: number;
  valorTaxa: number;
  codigoCopiaECola: string;
  expiraEm: string | null;
}

function calcularRestante(expiraEm: string | null): { texto: string; expirado: boolean } {
  if (!expiraEm) return { texto: '', expirado: false };
  const diff = new Date(expiraEm).getTime() - Date.now();
  if (diff <= 0) return { texto: 'Prazo expirado', expirado: true };
  const totalSeg = Math.floor(diff / 1000);
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return { texto: `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`, expirado: false };
}

export function PixBrCodeCard({
  agendamentoId,
  valorTaxa,
  codigoCopiaECola,
  expiraEm,
}: PixBrCodeCardProps) {
  const [copiado, setCopiado] = useState(false);
  const [contagem, setContagem] = useState(() => calcularRestante(expiraEm));

  useEffect(() => {
    if (!expiraEm) return;
    setContagem(calcularRestante(expiraEm));
    const id = window.setInterval(() => setContagem(calcularRestante(expiraEm)), 1000);
    return () => window.clearInterval(id);
  }, [expiraEm]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigoCopiaECola);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback: usuário seleciona o texto no campo abaixo.
    }
  }

  return (
    <div className="kort-card-suave flex flex-col items-center gap-4 rounded-2xl p-5 text-center sm:p-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
        >
          <QrCode className="h-3.5 w-3.5" />
          Taxa Pix · {formatarMoeda(valorTaxa)}
        </span>
        {expiraEm && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              contagem.expirado ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {contagem.expirado ? contagem.texto : `Expira em ${contagem.texto}`}
          </span>
        )}
      </div>

      {/* Fundo branco obrigatório para leitura confiável em qualquer câmera bancária */}
      <div className="rounded-2xl bg-white p-4 shadow-md">
        <QRCodeSVG value={codigoCopiaECola} size={200} level="M" includeMargin={false} />
      </div>

      <p className="max-w-md text-xs leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
        Escaneie o QR Code ou copie o código Pix abaixo. Identificador:{' '}
        <strong className="font-mono" style={{ color: 'var(--cor-texto)' }}>
          KORT{agendamentoId}
        </strong>
        . Seu horário fica reservado temporariamente até o barbeiro confirmar o recebimento.
      </p>

      <div className="w-full max-w-md space-y-2.5">
        <textarea
          readOnly
          rows={3}
          value={codigoCopiaECola}
          onFocus={(e) => e.currentTarget.select()}
          className="kort-input resize-none font-mono text-[11px]"
          aria-label="Código Pix Copia e Cola"
        />
        <button
          type="button"
          onClick={() => void copiar()}
          className="kort-btn-destaque inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copiado ? 'Código Pix copiado!' : 'Copiar código Pix (Copia e Cola)'}
        </button>
      </div>
    </div>
  );
}
