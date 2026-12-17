import { useState } from 'react';
import type { PontoEvolucaoFinanceira } from '../../types/financeiro';
import { formatarMoeda } from '../../utils/formatadores';

interface GraficoFaturamentoProps {
  pontos: PontoEvolucaoFinanceira[];
}

export function GraficoFaturamento({ pontos }: GraficoFaturamentoProps) {
  const [ativoIdx, setAtivoIdx] = useState<number | null>(null);

  if (pontos.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
        Sem movimentações no período selecionado.
      </div>
    );
  }

  const maximo = Math.max(10, ...pontos.map((p) => Math.max(p.bruto, p.liquido)));
  const passoLabel = pontos.length > 18 ? 5 : pontos.length > 10 ? 2 : 1;
  const selecionado = ativoIdx !== null ? pontos[ativoIdx] : null;

  return (
    <div className="space-y-3">
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--cor-texto-suave)' }}>
            <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: 'var(--cor-arte-secundaria)' }} />
            Bruto
          </span>
          <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--cor-texto-suave)' }}>
            <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: 'var(--cor-destaque-legivel)' }} />
            Líquido
          </span>
        </div>

        {selecionado ? (
          <span className="font-medium" style={{ color: 'var(--cor-texto)' }}>
            {selecionado.label}: Bruto {formatarMoeda(selecionado.bruto)} · Líquido{' '}
            {formatarMoeda(selecionado.liquido)} ({selecionado.quantidade} atend.)
          </span>
        ) : (
          <span style={{ color: 'var(--cor-texto-suave)' }}>Passe o mouse ou toque em uma barra</span>
        )}
      </div>

      <div className="flex h-48 items-end gap-1 overflow-x-auto pt-4 pb-1">
        {pontos.map((ponto, idx) => {
          const alturaBruto = Math.max(ponto.bruto > 0 ? 4 : 0, (ponto.bruto / maximo) * 100);
          const alturaLiquido = Math.max(ponto.liquido > 0 ? 4 : 0, (ponto.liquido / maximo) * 100);
          const destacado = ativoIdx === idx;
          const mostrarLabel = idx % passoLabel === 0 || idx === pontos.length - 1;

          return (
            <button
              key={ponto.data}
              type="button"
              onMouseEnter={() => setAtivoIdx(idx)}
              onMouseLeave={() => setAtivoIdx(null)}
              onFocus={() => setAtivoIdx(idx)}
              onBlur={() => setAtivoIdx(null)}
              className="group flex h-full min-w-[14px] flex-1 cursor-pointer flex-col items-center justify-end gap-1.5 outline-none"
              aria-label={`${ponto.label}: Bruto ${formatarMoeda(ponto.bruto)}, Líquido ${formatarMoeda(ponto.liquido)}`}
            >
              <div className="flex h-full w-full items-end justify-center gap-0.5 px-0.5">
                <span
                  className="w-1/2 max-w-[14px] rounded-t-xs transition-opacity"
                  style={{
                    height: `${alturaBruto}%`,
                    backgroundColor: 'var(--cor-arte-secundaria)',
                    opacity: destacado ? 1 : 0.65,
                  }}
                />
                <span
                  className="w-1/2 max-w-[14px] rounded-t-xs transition-opacity"
                  style={{
                    height: `${alturaLiquido}%`,
                    backgroundColor: 'var(--cor-destaque-legivel)',
                    opacity: destacado ? 1 : 0.9,
                  }}
                />
              </div>
              <span
                className="h-4 text-[10px] whitespace-nowrap"
                style={{
                  color: destacado ? 'var(--cor-texto)' : 'var(--cor-texto-suave)',
                  opacity: mostrarLabel || destacado ? 1 : 0,
                }}
              >
                {ponto.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
