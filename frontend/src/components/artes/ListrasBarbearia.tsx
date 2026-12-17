import { useId } from 'react';

interface ListrasBarbeariaProps {
  /** Progresso de rolagem (0 a 1) que desloca suavemente as listras diagonais. */
  progresso?: number;
  className?: string;
}

/** Barber pole minimalista em SVG inline com deslocamento suave via clipPath. */
export function ListrasBarbearia({ progresso = 0.5, className = '' }: ListrasBarbeariaProps) {
  const clipId = useId();
  const p = Math.min(1, Math.max(0, progresso));
  const deslocamentoY = -p * 44;

  return (
    <svg
      viewBox="0 0 64 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="16" y="28" width="32" height="104" rx="4" />
        </clipPath>
      </defs>

      {/* Tampa superior */}
      <g data-peca="tampa-superior">
        <circle cx="32" cy="14" r="6" fill="var(--cor-arte-tinta)" />
        <rect x="11" y="20" width="42" height="9" rx="4.5" fill="var(--cor-arte-tinta)" />
      </g>

      {/* Cilindro com listras diagonais */}
      <rect
        x="16"
        y="28"
        width="32"
        height="104"
        fill="var(--cor-superficie-solida)"
        stroke="var(--cor-arte-tinta)"
        strokeWidth="3"
      />

      <g clipPath={`url(#${clipId})`} data-peca="listras">
        <g style={{ transform: `translate3d(0, ${deslocamentoY}px, 0)`, willChange: 'transform' }}>
          {[-20, 12, 44, 76, 108, 140, 172].map((y, idx) => (
            <line
              key={y}
              x1="4"
              y1={y + 24}
              x2="60"
              y2={y}
              stroke={idx % 2 === 0 ? 'var(--cor-arte-destaque)' : 'var(--cor-arte-tinta)'}
              strokeWidth="10"
            />
          ))}
        </g>
      </g>

      {/* Tampa inferior */}
      <g data-peca="tampa-inferior">
        <rect x="11" y="131" width="42" height="9" rx="4.5" fill="var(--cor-arte-tinta)" />
        <circle cx="32" cy="146" r="5" fill="var(--cor-arte-destaque)" />
      </g>
    </svg>
  );
}
