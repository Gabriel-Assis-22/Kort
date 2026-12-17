interface ChapeuBucketProps {
  /** Progresso de montagem das peças (0 = separado, 1 = montado). */
  progresso?: number;
  /** Versão simplificada para ícones pequenos (ex.: cabeçalho). */
  compacto?: boolean;
  className?: string;
}

/**
 * Chapéu bucket liso em SVG inline modular (estilo bold ink).
 * Peças: sombra-interna, copa, faixa-costura e aba.
 */
export function ChapeuBucket({ progresso = 1, compacto = false, className = '' }: ChapeuBucketProps) {
  const p = Math.min(1, Math.max(0, progresso));
  const inv = 1 - p;
  const espessura = compacto ? 7.5 : 4.5;

  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sombra interna da abertura do chapéu */}
      <g
        data-peca="sombra-interna"
        style={{
          transform: `translate3d(0, ${inv * 14}px, 0) scale(${0.86 + p * 0.14})`,
          transformOrigin: '110px 98px',
          opacity: 0.25 + p * 0.75,
        }}
      >
        <path
          d="M 28 99 C 60 80 160 80 192 99 C 166 113 54 113 28 99 Z"
          fill="var(--cor-arte-tinta)"
          opacity={compacto ? '0.45' : '0.28'}
        />
      </g>

      {/* Copa lisa do bucket hat */}
      <g
        data-peca="copa"
        style={{
          transform: `translate3d(0, ${-inv * 18}px, 0)`,
          opacity: 0.35 + p * 0.65,
        }}
      >
        <path
          d="M 60 76 L 73 34 C 77 22 92 18 110 18 C 128 18 143 22 147 34 L 160 76 Z"
          fill="var(--cor-superficie-solida)"
          stroke="var(--cor-arte-tinta)"
          strokeWidth={espessura}
          strokeLinejoin="round"
        />
        {!compacto && (
          <>
            {/* Traços sutis de volume estilo bold ink (mantendo o chapéu liso, sem estampas) */}
            <path
              d="M 80 30 C 76 42 72 56 69 70"
              stroke="var(--cor-arte-tinta)"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.82"
            />
            <path
              d="M 102 24 C 117 24 132 27 139 34"
              stroke="var(--cor-arte-tinta)"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M 134 45 L 146 50 L 138 54"
              stroke="var(--cor-arte-tinta)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.55"
            />
          </>
        )}
      </g>

      {/* Faixa de costura entre copa e aba */}
      <g
        data-peca="faixa-costura"
        style={{
          transform: `scaleX(${0.75 + p * 0.25})`,
          transformOrigin: '110px 72px',
          opacity: p,
        }}
      >
        <path
          d="M 60 76 C 88 64 132 64 160 76"
          stroke="var(--cor-arte-destaque)"
          strokeWidth={compacto ? 5.5 : 3.8}
          strokeLinecap="round"
        />
        {!compacto && (
          <path
            d="M 63 69 C 89 58 131 58 157 69"
            stroke="var(--cor-arte-destaque)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="4 6"
            opacity="0.85"
          />
        )}
      </g>

      {/* Aba inclinada lisa */}
      <g
        data-peca="aba"
        style={{
          transform: `translate3d(0, ${inv * 16}px, 0)`,
          opacity: 0.35 + p * 0.65,
        }}
      >
        <path
          d="M 60 76 C 41 82 26 91 18 100 C 52 80 168 80 202 100 C 194 91 179 82 160 76 C 132 65 88 65 60 76 Z"
          fill="var(--cor-superficie-solida)"
          stroke="var(--cor-arte-tinta)"
          strokeWidth={espessura}
          strokeLinejoin="round"
        />
        {!compacto && (
          <path
            d="M 30 96 C 62 79 158 79 190 96"
            stroke="var(--cor-arte-secundaria)"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.6"
          />
        )}
      </g>
    </svg>
  );
}
