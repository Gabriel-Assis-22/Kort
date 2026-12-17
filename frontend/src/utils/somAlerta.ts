let audioCtx: AudioContext | null = null;

function obterAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  return audioCtx;
}

/** Deve ser chamado dentro de um clique do usuário para liberar o áudio em Smart TVs. */
export async function desbloquearAudioTv(): Promise<void> {
  const ctx = obterAudioContext();
  if (ctx && ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Ignora caso o navegador bloqueie.
    }
  }
}

/** Sintetiza um aviso sonoro curto de dois tons (funciona offline, sem arquivo MP3 externo). */
export function tocarSomAlertaTv(): void {
  const ctx = obterAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const agora = ctx.currentTime;
  const notas = [
    { freq: 659.25, inicio: 0, duracao: 0.18 }, // E5
    { freq: 880.0, inicio: 0.16, duracao: 0.34 }, // A5
  ];

  for (const nota of notas) {
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(nota.freq, agora + nota.inicio);

    ganho.gain.setValueAtTime(0.0001, agora + nota.inicio);
    ganho.gain.exponentialRampToValueAtTime(0.18, agora + nota.inicio + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, agora + nota.inicio + nota.duracao);

    osc.connect(ganho);
    ganho.connect(ctx.destination);
    osc.start(agora + nota.inicio);
    osc.stop(agora + nota.inicio + nota.duracao + 0.02);
  }
}
