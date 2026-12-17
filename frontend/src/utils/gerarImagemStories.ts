import barbeiroMaskUrl from '../assets/artes/barbeiro-assinatura.png';
import type { ConfiguracaoPublica, PaletaTema } from '../types/configuracao';
import {
  derivarTokensTema,
  hexParaRgba,
  obterCorTextoContraste,
} from './coresTema';

export interface OpcoesStories {
  canvas: HTMLCanvasElement;
  configuracao: ConfiguracaoPublica;
  paleta: PaletaTema;
  dataIso: string; // YYYY-MM-DD
  horarios: string[]; // ['09:00', '09:30', ...]
  subtituloServico?: string;
  modo: 'dark' | 'light';
  mostrarBarbeiro: boolean;
}

const LARGURA = 1080;
const ALTURA = 1920;

function carregarImagem(src: string, crossOrigin?: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function desenharRetanguloArredondado(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function formatarDataPorExtenso(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia);
  return data
    .toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
    .toUpperCase();
}

/**
 * Renderiza um card vertical 1080x1920 (9:16) pronto para WhatsApp Status / Instagram Stories.
 * Usa Canvas 2D nativo para evitar distorções e lidar com CORS de logos externas sem falhar.
 */
export async function renderizarStoriesCanvas(opcoes: OpcoesStories): Promise<boolean> {
  const { canvas, configuracao, paleta, dataIso, horarios, subtituloServico, modo, mostrarBarbeiro } = opcoes;
  canvas.width = LARGURA;
  canvas.height = ALTURA;

  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const tokens = derivarTokensTema(paleta, modo, 'Solido');
  const fundo = tokens['--cor-fundo'];
  const texto = tokens['--cor-texto'];
  const textoSuave = tokens['--cor-texto-suave'];
  const destaque = tokens['--cor-destaque'];
  const destaqueLegivel = tokens['--cor-destaque-legivel'];
  const superficie = tokens['--cor-superficie-solida'];
  const arteTinta = tokens['--cor-arte-tinta'];
  const textoSobreDestaque = obterCorTextoContraste(destaque);

  // 1. Fundo base + brilho radial + faixa diagonal arquitetônica
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, LARGURA, ALTURA);

  const gradTopo = ctx.createRadialGradient(LARGURA * 0.85, ALTURA * 0.14, 40, LARGURA * 0.85, ALTURA * 0.14, 680);
  gradTopo.addColorStop(0, hexParaRgba(destaque, modo === 'dark' ? 0.36 : 0.16));
  gradTopo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradTopo;
  ctx.fillRect(0, 0, LARGURA, ALTURA);

  ctx.save();
  ctx.fillStyle = hexParaRgba(destaque, modo === 'dark' ? 0.16 : 0.08);
  ctx.beginPath();
  ctx.moveTo(LARGURA - 240, 0);
  ctx.lineTo(LARGURA, 0);
  ctx.lineTo(420, ALTURA);
  ctx.lineTo(180, ALTURA);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Silhueta opcional do barbeiro como marca d'água no canto inferior direito
  if (mostrarBarbeiro) {
    const mascara = await carregarImagem(barbeiroMaskUrl);
    if (mascara) {
      const off = document.createElement('canvas');
      off.width = mascara.width;
      off.height = mascara.height;
      const octx = off.getContext('2d');
      if (octx) {
        octx.drawImage(mascara, 0, 0);
        octx.globalCompositeOperation = 'source-in';
        octx.fillStyle = arteTinta;
        octx.fillRect(0, 0, off.width, off.height);

        const targetH = 920;
        const targetW = (off.width / off.height) * targetH;
        ctx.save();
        ctx.globalAlpha = modo === 'dark' ? 0.14 : 0.1;
        ctx.drawImage(off, LARGURA - targetW + 30, ALTURA - targetH + 40, targetW, targetH);
        ctx.restore();
      }
    }
  }

  // 3. Moldura fina externa
  ctx.strokeStyle = hexParaRgba(arteTinta, 0.2);
  ctx.lineWidth = 3;
  desenharRetanguloArredondado(ctx, 56, 56, LARGURA - 112, ALTURA - 112, 42);
  ctx.stroke();

  // 4. Cabeçalho: Logo (com fallback seguro se CORS bloquear) ou monograma + nome
  let cursorY = 175;
  let logoDesenhada = false;

  if (configuracao.logoUrl) {
    const logoImg = await carregarImagem(configuracao.logoUrl, 'anonymous');
    if (logoImg) {
      const tamanho = 150;
      ctx.save();
      desenharRetanguloArredondado(ctx, (LARGURA - tamanho) / 2, cursorY, tamanho, tamanho, 34);
      ctx.clip();
      ctx.drawImage(logoImg, (LARGURA - tamanho) / 2, cursorY, tamanho, tamanho);
      ctx.restore();

      ctx.strokeStyle = hexParaRgba(arteTinta, 0.35);
      ctx.lineWidth = 4;
      desenharRetanguloArredondado(ctx, (LARGURA - tamanho) / 2, cursorY, tamanho, tamanho, 34);
      ctx.stroke();
      cursorY += tamanho + 54;
      logoDesenhada = true;
    }
  }

  if (!logoDesenhada) {
    const tamanho = 128;
    const x = (LARGURA - tamanho) / 2;
    ctx.fillStyle = destaque;
    desenharRetanguloArredondado(ctx, x, cursorY, tamanho, tamanho, 30);
    ctx.fill();
    ctx.fillStyle = textoSobreDestaque;
    ctx.font = '700 72px Oswald, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const inicial = (configuracao.nome || 'K').trim().charAt(0).toUpperCase();
    ctx.fillText(inicial, LARGURA / 2, cursorY + tamanho / 2 + 4);
    cursorY += tamanho + 48;
  }

  // Eyebrow
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = destaqueLegivel;
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('HORÁRIOS DISPONÍVEIS', LARGURA / 2, cursorY);
  cursorY += 86;

  // Nome da barbearia
  ctx.fillStyle = texto;
  ctx.font = '700 84px Oswald, sans-serif';
  ctx.fillText((configuracao.nome || 'KORT BARBEARIA').toUpperCase(), LARGURA / 2, cursorY, LARGURA - 180);
  cursorY += 68;

  // Data em destaque
  const textoData = formatarDataPorExtenso(dataIso);
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  const larguraData = Math.min(LARGURA - 200, ctx.measureText(textoData).width + 88);
  ctx.fillStyle = destaque;
  desenharRetanguloArredondado(ctx, (LARGURA - larguraData) / 2, cursorY - 40, larguraData, 68, 34);
  ctx.fill();
  ctx.fillStyle = textoSobreDestaque;
  ctx.textBaseline = 'middle';
  ctx.fillText(textoData, LARGURA / 2, cursorY - 5, larguraData - 40);
  cursorY += 66;

  if (subtituloServico) {
    ctx.fillStyle = textoSuave;
    ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtituloServico, LARGURA / 2, cursorY);
    cursorY += 54;
  } else {
    cursorY += 28;
  }

  // 5. Grade de horários disponíveis
  const areaInicioY = cursorY + 18;
  const maxExibir = 24;
  const visiveis = horarios.slice(0, maxExibir);
  const excedente = Math.max(0, horarios.length - maxExibir);

  if (visiveis.length === 0) {
    ctx.fillStyle = superficie;
    desenharRetanguloArredondado(ctx, 130, areaInicioY + 160, LARGURA - 260, 220, 32);
    ctx.fill();
    ctx.fillStyle = texto;
    ctx.font = '700 44px Oswald, sans-serif';
    ctx.fillText('AGENDA LOTADA NESTE DIA', LARGURA / 2, areaInicioY + 250);
    ctx.fillStyle = textoSuave;
    ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Consulte as próximas datas disponíveis.', LARGURA / 2, areaInicioY + 312);
  } else {
    const colunas = visiveis.length <= 6 ? 2 : 3;
    const gapX = 28;
    const gapY = 26;
    const margemX = 110;
    const larguraSlot = (LARGURA - margemX * 2 - gapX * (colunas - 1)) / colunas;
    const linhas = Math.ceil(visiveis.length / colunas);
    const alturaSlot = linhas > 6 ? 94 : 112;
    const alturaTotalGrade = linhas * alturaSlot + (linhas - 1) * gapY;
    const alturaDisponivel = 1520 - areaInicioY;
    const offsetY = areaInicioY + Math.max(0, (alturaDisponivel - alturaTotalGrade) / 2 - 20);

    visiveis.forEach((hora, idx) => {
      const col = idx % colunas;
      const lin = Math.floor(idx / colunas);
      const x = margemX + col * (larguraSlot + gapX);
      const y = offsetY + lin * (alturaSlot + gapY);

      ctx.fillStyle = hexParaRgba(superficie, modo === 'dark' ? 0.9 : 0.94);
      desenharRetanguloArredondado(ctx, x, y, larguraSlot, alturaSlot, 24);
      ctx.fill();

      ctx.strokeStyle = hexParaRgba(arteTinta, 0.24);
      ctx.lineWidth = 2.5;
      desenharRetanguloArredondado(ctx, x, y, larguraSlot, alturaSlot, 24);
      ctx.stroke();

      // Barra lateral de destaque (10%)
      ctx.fillStyle = destaque;
      desenharRetanguloArredondado(ctx, x + 18, y + alturaSlot * 0.26, 8, alturaSlot * 0.48, 4);
      ctx.fill();

      ctx.fillStyle = texto;
      ctx.font = `700 ${linhas > 6 ? 40 : 48}px Oswald, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hora, x + larguraSlot / 2 + 6, y + alturaSlot / 2 + 2);
    });

    if (excedente > 0) {
      ctx.fillStyle = destaqueLegivel;
      ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`+ ${excedente} horário(s) livre(s) no link`, LARGURA / 2, offsetY + alturaTotalGrade + 54);
    }
  }

  // 6. Rodapé: CTA e contato
  ctx.strokeStyle = hexParaRgba(arteTinta, 0.22);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 1615);
  ctx.lineTo(LARGURA - 140, 1615);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = texto;
  ctx.font = '700 40px Oswald, sans-serif';
  ctx.fillText('GARANTA O SEU HORÁRIO', LARGURA / 2, 1685);

  const linhaContato = [configuracao.telefoneContato, configuracao.endereco]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join('  ·  ');

  ctx.fillStyle = textoSuave;
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(linhaContato || 'Agendamento online disponível', LARGURA / 2, 1745, LARGURA - 200);

  return logoDesenhada || !configuracao.logoUrl;
}
