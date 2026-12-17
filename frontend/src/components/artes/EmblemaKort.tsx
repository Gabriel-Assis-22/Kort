interface EmblemaKortProps {
  /** Progresso de encaixe do emblema (0 = decomposto, 1 = alinhado). */
  progresso?: number;
  className?: string;
}

/** Emblema geométrico decomposto da marca Kort orientado à rolagem. */
export function EmblemaKort({ progresso = 1, className = '' }: EmblemaKortProps) {
  const p = Math.min(1, Math.max(0, progresso));
  const inv = 1 - p;

  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Losango externo */}
      <g
        data-peca="losango-externo"
        style={{
          transform: `scale(${0.86 + p * 0.14}) rotate(${inv * -18}deg)`,
          transformOrigin: '90px 90px',
          opacity: 0.4 + p * 0.6,
          willChange: 'transform, opacity',
        }}
      >
        <polygon
          points="90,14 166,90 90,166 14,90"
          stroke="var(--cor-arte-tinta)"
          strokeWidth="4"
        />
      </g>

      {/* Losango interno de destaque */}
      <g
        data-peca="losango-interno"
        style={{
          transform: `scale(${1.12 - p * 0.12}) rotate(${inv * 18}deg)`,
          transformOrigin: '90px 90px',
          opacity: 0.35 + p * 0.65,
          willChange: 'transform, opacity',
        }}
      >
        <polygon
          points="90,28 152,90 90,152 28,90"
          stroke="var(--cor-arte-destaque)"
          strokeWidth="2.2"
          fill="var(--cor-superficie-solida)"
        />
      </g>

      {/* Linhas horizontais laterais */}
      <g
        data-peca="linhas-laterais"
        style={{
          transform: `scaleX(${0.5 + p * 0.5})`,
          transformOrigin: '90px 90px',
          opacity: p,
        }}
      >
        <line x1="36" y1="90" x2="54" y2="90" stroke="var(--cor-arte-secundaria)" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="126" y1="90" x2="144" y2="90" stroke="var(--cor-arte-secundaria)" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Monograma K */}
      <g
        data-peca="monograma"
        style={{
          transform: `translate3d(0, ${inv * 10}px, 0)`,
          opacity: 0.5 + p * 0.5,
        }}
      >
        <path
          d="M 74 62 L 74 118 M 108 62 L 76 90 L 110 118"
          stroke="var(--cor-arte-tinta)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
