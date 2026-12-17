import { CheckCircle2, Clock3, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { extrairMensagemErro } from '../../services/api';
import { financeiroService } from '../../services/financeiroService';
import type { FormaPagamento, LancamentoFinanceiro } from '../../types/financeiro';
import { formatarMoeda } from '../../utils/formatadores';

export interface AlvoFechamento {
  agendamentoId: number;
  clienteNome: string;
  servicosResumo: string;
  valorPrevisto: number;
  valorTaxaPaga: number;
}

interface ModalFechamentoAtendimentoProps {
  alvo: AlvoFechamento;
  aoFechar: () => void;
  aoConcluir: (lancamento: LancamentoFinanceiro) => void;
}

const FORMAS: Array<{ valor: FormaPagamento; label: string }> = [
  { valor: 'Pix', label: 'Pix' },
  { valor: 'Dinheiro', label: 'Dinheiro' },
  { valor: 'Cartao', label: 'Cartão' },
];

export function ModalFechamentoAtendimento({
  alvo,
  aoFechar,
  aoConcluir,
}: ModalFechamentoAtendimentoProps) {
  const [modoAjuste, setModoAjuste] = useState(false);
  const [valorFinal, setValorFinal] = useState(alvo.valorPrevisto.toFixed(2));
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('Pix');
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const restante = Math.max(0, alvo.valorPrevisto - alvo.valorTaxaPaga);

  async function enviar(acao: 'Confirmar' | 'Ajustar' | 'Fiado') {
    setErro(null);
    const numero = Number(valorFinal.replace(',', '.'));
    if (acao === 'Ajustar' && (!Number.isFinite(numero) || numero < 0)) {
      setErro('Informe um valor final válido.');
      return;
    }

    setSalvando(true);
    try {
      const resultado = await financeiroService.fecharAtendimento(alvo.agendamentoId, {
        acao,
        valorFinalPago: acao === 'Ajustar' ? numero : null,
        formaPagamento: acao === 'Fiado' ? null : formaPagamento,
        observacao: observacao.trim() || null,
      });
      aoConcluir(resultado);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível registrar o fechamento.'));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-fechamento"
    >
      <div className="kort-card w-full max-w-md space-y-5 rounded-3xl p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
              Fechamento Pós-Atendimento
            </p>
            <h2 id="titulo-fechamento" className="font-display mt-0.5 text-xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
              Confirmar pagamento
            </h2>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            className="kort-btn-contorno flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="kort-card-suave rounded-2xl p-4 text-sm leading-relaxed" style={{ color: 'var(--cor-texto)' }}>
          O atendimento de <strong>{alvo.clienteNome}</strong> ({alvo.servicosResumo}) no valor de{' '}
          <strong>{formatarMoeda(alvo.valorPrevisto)}</strong> foi pago? Deseja ajustar?
        </p>

        {alvo.valorTaxaPaga > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-400">
            <span>Sinal já pago: {formatarMoeda(alvo.valorTaxaPaga)}</span>
            <strong>Restante: {formatarMoeda(restante)}</strong>
          </div>
        )}

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
            Forma de pagamento (para confirmação/ajuste)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {FORMAS.map((f) => (
              <button
                key={f.valor}
                type="button"
                onClick={() => setFormaPagamento(f.valor)}
                className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold ${
                  formaPagamento === f.valor ? 'kort-btn-destaque' : 'kort-btn-contorno'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {modoAjuste && (
          <div className="space-y-3 rounded-2xl border p-4" style={{ borderColor: 'var(--cor-borda-forte)' }}>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                Valor total final cobrado (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={valorFinal}
                onChange={(e) => setValorFinal(e.target.value)}
                className="kort-input"
              />
              {alvo.valorTaxaPaga > 0 && (
                <p className="mt-1 text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  Informe o valor total (incluindo os {formatarMoeda(alvo.valorTaxaPaga)} já pagos de sinal).
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                Observação (opcional)
              </label>
              <input
                type="text"
                maxLength={500}
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Ex.: Acréscimo de sobrancelha, desconto..."
                className="kort-input"
              />
            </div>
          </div>
        )}

        {erro && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
            {erro}
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {modoAjuste ? (
            <button
              type="button"
              disabled={salvando}
              onClick={() => void enviar('Ajustar')}
              className="kort-btn-destaque inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {salvando ? 'Salvando...' : 'Confirmar com valor ajustado'}
            </button>
          ) : (
            <button
              type="button"
              disabled={salvando}
              onClick={() => void enviar('Confirmar')}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {salvando ? 'Confirmando...' : `Sim — Confirmar (${formatarMoeda(alvo.valorPrevisto)})`}
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={salvando}
              onClick={() => setModoAjuste((v) => !v)}
              className="kort-btn-contorno inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold disabled:opacity-60"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {modoAjuste ? 'Cancelar ajuste' : 'Ajustar valor'}
            </button>

            <button
              type="button"
              disabled={salvando}
              onClick={() => void enviar('Fiado')}
              className="kort-btn-contorno inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-400 disabled:opacity-60"
            >
              <Clock3 className="h-3.5 w-3.5" />
              Pagar depois (Fiado)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
