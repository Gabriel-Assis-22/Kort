import { useEffect, useState } from 'react';
import barbeiroMaskUrl from '../../assets/artes/barbeiro-assinatura.png';
import { usePrefereMovimentoReduzido } from '../../hooks/useProgressoScroll';
import { useTema } from '../../hooks/useTema';

interface ArteBarbeiroAssinaturaProps {
  /** Progresso opcional (0 a 1) para entrada ou parallax; quando omitido, anima suavemente ao montar. */
  progresso?: number;
  /** Quando true (padrão), respeita a flag ExibirArteBarbeiro da configuração white-label. */
  respeitarConfiguracao?: boolean;
  /** Exibe o corte geométrico/brilho temático atrás da ilustração. */
  mostrarFundoGeometrico?: boolean;
  className?: string;
}

export function ArteBarbeiroAssinatura({
  progresso,
  respeitarConfiguracao = true,
  mostrarFundoGeometrico = true,
  className = '',
}: ArteBarbeiroAssinaturaProps) {
  const { exibirArteBarbeiro } = useTema();
  const reduzido = usePrefereMovimentoReduzido();
  const [montado, setMontado] = useState(reduzido);

  useEffect(() => {
    if (reduzido) {
      setMontado(true);
      return;
    }
    const id = window.requestAnimationFrame(() => setMontado(true));
    return () => window.cancelAnimationFrame(id);
  }, [reduzido]);

  if (respeitarConfiguracao && !exibirArteBarbeiro) {
    return null;
  }

  const fator = progresso !== undefined ? Math.min(1, Math.max(0, progresso)) : montado ? 1 : 0;
  const deslocamentoY = (1 - fator) * 26;
  const escala = 0.95 + fator * 0.05;

  const estiloMascara = {
    maskImage: `url(${barbeiroMaskUrl})`,
    WebkitMaskImage: `url(${barbeiroMaskUrl})`,
    maskSize: 'contain',
    WebkitMaskSize: 'contain',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center bottom',
    WebkitMaskPosition: 'center bottom',
  };

  return (
    <div
      className={`relative flex items-end justify-center select-none ${className}`}
      aria-label="Ilustração autoral do barbeiro da casa"
      role="img"
    >
      {mostrarFundoGeometrico && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* Halo radial suave na cor de destaque (10%) */}
          <div
            className="h-72 w-72 rounded-full blur-3xl transition-transform duration-700 sm:h-88 sm:w-88"
            style={{
              background: 'var(--cor-destaque-glow)',
              transform: `scale(${0.86 + fator * 0.14})`,
              opacity: 0.45 + fator * 0.45,
            }}
          />

          {/* Faixa diagonal arquitetônica + moldura fina */}
          <svg
            viewBox="0 0 320 420"
            className="absolute h-full w-full max-w-[340px]"
            fill="none"
            aria-hidden="true"
          >
            <g
              style={{
                transform: `translate(${(1 - fator) * 18}px, ${(1 - fator) * -12}px)`,
                transition: progresso === undefined ? 'transform 800ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
              }}
            >
              <polygon
                points="210,36 286,36 146,376 70,376"
                fill="var(--cor-destaque-10)"
                opacity="0.26"
              />
              <line
                x1="296"
                y1="52"
                x2="162"
                y2="378"
                stroke="var(--cor-arte-destaque)"
                strokeWidth="2"
                opacity="0.7"
              />
            </g>

            <g
              style={{
                transform: `translate(${(1 - fator) * -14}px, ${(1 - fator) * 10}px)`,
                transition: progresso === undefined ? 'transform 850ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
              }}
            >
              <path
                d="M 48 92 L 48 48 L 96 48"
                stroke="var(--cor-arte-secundaria)"
                strokeWidth="1.5"
                opacity="0.55"
              />
              <path
                d="M 272 328 L 272 372 L 224 372"
                stroke="var(--cor-arte-secundaria)"
                strokeWidth="1.5"
                opacity="0.55"
              />
            </g>
          </svg>
        </div>
      )}

      {/* Camada principal da ilustração em máscara alfa — reage à paleta 60-30-10 */}
      <div
        className="relative aspect-[514/1080] w-full max-w-[260px] sm:max-w-[300px]"
        style={{
          transform: `translate3d(0, ${deslocamentoY}px, 0) scale(${escala})`,
          opacity: fator,
          transition:
            progresso === undefined
              ? 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease'
              : undefined,
          willChange: 'transform, opacity',
        }}
      >
        {/* Sombra sutil deslocada para profundidade no modo claro e escuro */}
        <div
          className="absolute inset-0"
          style={{
            ...estiloMascara,
            backgroundColor: 'var(--cor-arte-fundo-sombra)',
            transform: 'translate3d(5px, 6px, 0)',
          }}
        />
        <div
          className="relative h-full w-full"
          style={{
            ...estiloMascara,
            backgroundColor: 'var(--cor-arte-tinta)',
            transition: 'background-color 220ms ease',
          }}
        />
      </div>
    </div>
  );
}
