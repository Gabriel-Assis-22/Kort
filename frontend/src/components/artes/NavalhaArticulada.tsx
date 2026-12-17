interface NavalhaArticuladaProps {
  /** Progresso de abertura (0 = dobrada, 1 = aberta). */
  progresso?: number;
  className?: string;
}

/** Navalha clássica articulada orientada à rolagem (bold ink). */
export function NavalhaArticulada({ progresso = 1, className = '' }: NavalhaArticuladaProps) {
  const p = Math.min(1, Math.max(0, progresso));
  const inv = 1 - p;

  // Abre suavemente de 138° (recolhida sobre o cabo) até -10° (aberta).
  const anguloLamina = 138 * inv - 10 * p;
  const anguloCabo = 14 * inv - 4 * p;

  return (
    <svg
      viewBox="0 0 260 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Lâmina */}
      <g
        data-peca="lamina"
        style={{
          transform: `rotate(${anguloLamina}deg)`,
          transformOrigin: '116px 64px',
          willChange: 'transform',
        }}
      >
        <path
          d="M 96 54 C 104 54 110 58 116 64 L 138 60 L 236 52 C 242 52 245 58 242 66 C 239 73 234 77 224 77 L 138 74 L 122 68"
          fill="var(--cor-superficie-solida)"
          stroke="var(--cor-arte-tinta)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="142"
          y1="67"
          x2="232"
          y2="62"
          stroke="var(--cor-arte-secundaria)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="142"
          y1="72"
          x2="226"
          y2="71"
          stroke="var(--cor-arte-tinta)"
          strokeWidth="1.5"
          opacity="0.55"
        />
      </g>

      {/* Cabo */}
      <g
        data-peca="cabo"
        style={{
          transform: `rotate(${anguloCabo}deg)`,
          transformOrigin: '116px 64px',
          willChange: 'transform',
        }}
      >
        <path
          d="M 122 54 C 92 52 50 56 22 62 C 14 64 14 78 24 80 C 56 84 94 78 122 74 C 127 72 127 56 122 54 Z"
          fill="var(--cor-destaque-10)"
          stroke="var(--cor-arte-tinta)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="30" cy="70" r="3.2" fill="var(--cor-arte-tinta)" />
      </g>

      {/* Pino pivô */}
      <g data-peca="pino">
        <circle cx="116" cy="64" r="5.5" fill="var(--cor-superficie-solida)" stroke="var(--cor-arte-tinta)" strokeWidth="2.8" />
        <circle cx="116" cy="64" r="2.2" fill="var(--cor-arte-destaque)" />
      </g>
    </svg>
  );
}
