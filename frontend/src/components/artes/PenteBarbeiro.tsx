interface PenteBarbeiroProps {
  /** Progresso de alinhamento das peças (0 = desalinhado, 1 = montado). */
  progresso?: number;
  className?: string;
}

const DENTES_LARGOS = [28, 42, 56, 70, 84, 98, 112];
const DENTES_FINOS = [128, 138, 148, 158, 168, 178, 188, 198, 208, 218];

/** Pente clássico de corte (dentes largos e finos) em SVG inline modular. */
export function PenteBarbeiro({ progresso = 1, className = '' }: PenteBarbeiroProps) {
  const p = Math.min(1, Math.max(0, progresso));
  const inv = 1 - p;

  return (
    <svg
      viewBox="0 0 248 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Dorso superior */}
      <g
        data-peca="dorso"
        style={{
          transform: `translate3d(${-inv * 18}px, 0, 0)`,
          willChange: 'transform',
        }}
      >
        <rect
          x="16"
          y="20"
          width="216"
          height="14"
          rx="7"
          fill="var(--cor-arte-tinta)"
        />
        <line
          x1="34"
          y1="27"
          x2="112"
          y2="27"
          stroke="var(--cor-arte-destaque)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      {/* Dentes largos */}
      <g
        data-peca="dentes-largos"
        style={{
          transform: `translate3d(0, ${inv * 14}px, 0)`,
          opacity: 0.4 + p * 0.6,
          willChange: 'transform, opacity',
        }}
      >
        {DENTES_LARGOS.map((x) => (
          <line
            key={x}
            x1={x}
            y1="32"
            x2={x}
            y2="70"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Dentes finos */}
      <g
        data-peca="dentes-finos"
        style={{
          transform: `translate3d(${inv * 12}px, ${inv * 10}px, 0)`,
          opacity: 0.4 + p * 0.6,
          willChange: 'transform, opacity',
        }}
      >
        {DENTES_FINOS.map((x) => (
          <line
            key={x}
            x1={x}
            y1="32"
            x2={x}
            y2="70"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  );
}
