import {
  PALETA_KORT_CLASSICO,
  type EstiloSuperficie,
  type ModoTemaAtivo,
  type PaletaTema,
} from '../types/configuracao';

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export interface PresetTema {
  id: string;
  nome: string;
  paleta: PaletaTema;
}

export const PRESETS_TEMA: PresetTema[] = [
  { id: 'kort-classico', nome: 'Kort Clássico', paleta: { ...PALETA_KORT_CLASSICO } },
  {
    id: 'navalha-ouro',
    nome: 'Navalha & Ouro',
    paleta: { corBase60: '#121316', corSecundaria30: '#e5dfd3', corDestaque10: '#b4832c' },
  },
  {
    id: 'couro-carvao',
    nome: 'Couro & Carvão',
    paleta: { corBase60: '#1c1917', corSecundaria30: '#d6cfc7', corDestaque10: '#8b3a1e' },
  },
  {
    id: 'aco-esmeralda',
    nome: 'Aço & Esmeralda',
    paleta: { corBase60: '#11181c', corSecundaria30: '#d1d5db', corDestaque10: '#0f5c4d' },
  },
  {
    id: 'urbano-grafite',
    nome: 'Urbano Grafite',
    paleta: { corBase60: '#18181b', corSecundaria30: '#e4e4e7', corDestaque10: '#52525b' },
  },
];

function limitar(valor: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, valor));
}

export function ehHexValido(valor: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(valor.trim());
}

export function normalizarHex(valor: string | undefined, fallback: string): string {
  const limpo = (valor ?? '').trim();
  const comHash = limpo.startsWith('#') ? limpo : `#${limpo}`;
  if (!ehHexValido(comHash)) return fallback.toLowerCase();

  if (comHash.length === 4) {
    const [, r, g, b] = comHash;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return comHash.toLowerCase();
}

export function hexParaRgb(hex: string): Rgb {
  const n = normalizarHex(hex, '#000000').slice(1);
  return {
    r: parseInt(n.slice(0, 2), 16),
    g: parseInt(n.slice(2, 4), 16),
    b: parseInt(n.slice(4, 6), 16),
  };
}

export function rgbParaHex({ r, g, b }: Rgb): string {
  const f = (v: number) => Math.round(limitar(v, 0, 255)).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`;
}

export function rgbParaHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h *= 60;
  }

  return { h, s: s * 100, l: l * 100 };
}

export function hslParaRgb({ h, s, l }: Hsl): Rgb {
  const sn = limitar(s, 0, 100) / 100;
  const ln = limitar(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;

  let rn = 0;
  let gn = 0;
  let bn = 0;
  const hn = ((h % 360) + 360) % 360;

  if (hn < 60) [rn, gn, bn] = [c, x, 0];
  else if (hn < 120) [rn, gn, bn] = [x, c, 0];
  else if (hn < 180) [rn, gn, bn] = [0, c, x];
  else if (hn < 240) [rn, gn, bn] = [0, x, c];
  else if (hn < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];

  return {
    r: (rn + m) * 255,
    g: (gn + m) * 255,
    b: (bn + m) * 255,
  };
}

export function calcularLuminanciaRelativa({ r, g, b }: Rgb): number {
  const canal = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

export function calcularRazaoContraste(hexA: string, hexB: string): number {
  const lumA = calcularLuminanciaRelativa(hexParaRgb(hexA));
  const lumB = calcularLuminanciaRelativa(hexParaRgb(hexB));
  const maisClara = Math.max(lumA, lumB);
  const maisEscura = Math.min(lumA, lumB);
  return (maisClara + 0.05) / (maisEscura + 0.05);
}

export function misturarHex(hexA: string, hexB: string, pesoB: number): string {
  const t = limitar(pesoB, 0, 1);
  const a = hexParaRgb(hexA);
  const b = hexParaRgb(hexB);
  return rgbParaHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

export function hexParaRgba(hex: string, alfa: number): string {
  const { r, g, b } = hexParaRgb(hex);
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${limitar(alfa, 0, 1).toFixed(3)})`;
}

export function obterCorTextoContraste(fundoHex: string, claro = '#f8f9fa', escuro = '#121518'): string {
  return calcularRazaoContraste(fundoHex, claro) >= calcularRazaoContraste(fundoHex, escuro)
    ? claro
    : escuro;
}

export function ajustarLuminosidade(hex: string, deltaL: number): string {
  const hsl = rgbParaHsl(hexParaRgb(hex));
  return rgbParaHex(hslParaRgb({ ...hsl, l: limitar(hsl.l + deltaL, 4, 96) }));
}

export function garantirContrasteMinimo(
  corHex: string,
  fundoHex: string,
  contrasteMinimo = 4.5,
): string {
  if (calcularRazaoContraste(corHex, fundoHex) >= contrasteMinimo) return corHex;

  const fundoEscuro = calcularLuminanciaRelativa(hexParaRgb(fundoHex)) < 0.35;
  const hsl = rgbParaHsl(hexParaRgb(corHex));
  const passo = fundoEscuro ? 2.5 : -2.5;

  let melhor = corHex;
  for (let i = 0; i < 38; i++) {
    hsl.l = limitar(hsl.l + passo, 6, 94);
    const candidato = rgbParaHex(hslParaRgb(hsl));
    melhor = candidato;
    if (calcularRazaoContraste(candidato, fundoHex) >= contrasteMinimo) {
      return candidato;
    }
  }

  return melhor;
}

export interface TokensTema {
  [variavel: string]: string;
}

export function derivarTokensTema(
  paletaBruta: PaletaTema,
  modo: ModoTemaAtivo,
  superficie: EstiloSuperficie,
): TokensTema {
  const base60 = normalizarHex(paletaBruta.corBase60, PALETA_KORT_CLASSICO.corBase60);
  const sec30 = normalizarHex(paletaBruta.corSecundaria30, PALETA_KORT_CLASSICO.corSecundaria30);
  const dest10 = normalizarHex(paletaBruta.corDestaque10, PALETA_KORT_CLASSICO.corDestaque10);

  // Identifica qual das duas cores estruturais é naturalmente mais escura/clara
  // para que o modo escuro permaneça escuro e o modo claro permaneça claro mesmo se invertidas.
  const lumBase = calcularLuminanciaRelativa(hexParaRgb(base60));
  const lumSec = calcularLuminanciaRelativa(hexParaRgb(sec30));
  const ancoraEscura = lumBase <= lumSec ? base60 : sec30;
  const ancoraClara = lumBase <= lumSec ? sec30 : base60;

  const hslEscura = rgbParaHsl(hexParaRgb(ancoraEscura));
  const hslClara = rgbParaHsl(hexParaRgb(ancoraClara));
  const hslDestaque = rgbParaHsl(hexParaRgb(dest10));

  const fundoEscuro =
    hslEscura.l <= 18
      ? ancoraEscura
      : rgbParaHex(hslParaRgb({ h: hslEscura.h, s: Math.min(hslEscura.s, 28), l: 10 }));

  const fundoClaro =
    hslClara.l >= 88
      ? ancoraClara
      : misturarHex('#ffffff', rgbParaHex(hslParaRgb({ h: hslClara.h, s: Math.min(hslClara.s, 20), l: 84 })), 0.35);

  const ehEscuro = modo === 'dark';
  const ehGlass = superficie === 'Glass';

  const fundo = ehEscuro ? fundoEscuro : fundoClaro;
  const fundoAlt = ehEscuro ? ajustarLuminosidade(fundoEscuro, -3) : misturarHex(fundoClaro, ancoraEscura, 0.05);
  const superficieSolida = ehEscuro ? ajustarLuminosidade(fundoEscuro, 5.5) : '#ffffff';
  const superficie2Solida = ehEscuro ? ajustarLuminosidade(fundoEscuro, 9.5) : misturarHex(fundoClaro, ancoraEscura, 0.06);

  const textoBase = ehEscuro
    ? garantirContrasteMinimo(misturarHex(ancoraClara, '#ffffff', 0.38), fundo, 10)
    : garantirContrasteMinimo(ancoraEscura, fundo, 10);

  const textoSuave = ehEscuro
    ? garantirContrasteMinimo(misturarHex(ancoraClara, fundo, 0.34), superficieSolida, 5.0)
    : garantirContrasteMinimo(misturarHex(ancoraEscura, fundo, 0.38), superficieSolida, 5.0);

  const destaqueHover = hslDestaque.l < 40 ? ajustarLuminosidade(dest10, 7) : ajustarLuminosidade(dest10, -7);
  const destaqueAtivo = hslDestaque.l < 40 ? ajustarLuminosidade(dest10, -5) : ajustarLuminosidade(dest10, -13);
  const destaqueTexto = obterCorTextoContraste(dest10);
  const destaqueLegivel = garantirContrasteMinimo(dest10, superficieSolida, 4.6);
  const destaqueArte = ehEscuro
    ? garantirContrasteMinimo(dest10, fundo, 3.0)
    : garantirContrasteMinimo(dest10, fundo, 3.5);

  const arteTinta = ehEscuro
    ? garantirContrasteMinimo(misturarHex(ancoraClara, '#ffffff', 0.2), fundo, 7.5)
    : garantirContrasteMinimo(ancoraEscura, fundo, 11);

  const arteSecundaria = ehEscuro
    ? misturarHex(ancoraClara, fundo, 0.42)
    : misturarHex(ancoraEscura, fundo, 0.48);

  const superficieCss = ehGlass
    ? ehEscuro
      ? hexParaRgba(ajustarLuminosidade(fundoEscuro, 7), 0.62)
      : hexParaRgba('#ffffff', 0.72)
    : superficieSolida;

  const superficie2Css = ehGlass
    ? ehEscuro
      ? hexParaRgba(ajustarLuminosidade(fundoEscuro, 11), 0.56)
      : hexParaRgba(fundoClaro, 0.78)
    : superficie2Solida;

  const headerCss = ehGlass
    ? hexParaRgba(ehEscuro ? fundoEscuro : '#ffffff', ehEscuro ? 0.76 : 0.8)
    : ehEscuro
      ? fundoAlt
      : '#ffffff';

  const borda = ehEscuro ? hexParaRgba(ancoraClara, ehGlass ? 0.16 : 0.14) : hexParaRgba(ancoraEscura, 0.13);
  const bordaForte = ehEscuro ? hexParaRgba(ancoraClara, 0.3) : hexParaRgba(ancoraEscura, 0.26);

  return {
    // Tokens brutos da regra 60-30-10
    '--cor-base-60': base60,
    '--cor-secundaria-30': sec30,
    '--cor-destaque-10': dest10,

    // Camadas estruturais reativas a Claro/Escuro e Glass/Sólido
    '--cor-fundo': fundo,
    '--cor-fundo-alt': fundoAlt,
    '--cor-superficie': superficieCss,
    '--cor-superficie-solida': superficieSolida,
    '--cor-superficie-2': superficie2Css,
    '--cor-header': headerCss,
    '--cor-borda': borda,
    '--cor-borda-forte': bordaForte,
    '--cor-brilho-topo': ehEscuro ? 'rgba(255, 255, 255, 0.07)' : 'rgba(255, 255, 255, 0.9)',
    '--cor-sombra': ehEscuro ? 'rgba(0, 0, 0, 0.42)' : hexParaRgba(ancoraEscura, 0.08),

    // Tipografia com contraste garantido
    '--cor-texto': textoBase,
    '--cor-texto-suave': textoSuave,

    // Destaque (10%) + derivações de estado e legibilidade
    '--cor-destaque': dest10,
    '--cor-destaque-hover': destaqueHover,
    '--cor-destaque-ativo': destaqueAtivo,
    '--cor-destaque-texto': destaqueTexto,
    '--cor-destaque-legivel': destaqueLegivel,
    '--cor-destaque-suave': hexParaRgba(dest10, ehEscuro ? 0.28 : 0.11),
    '--cor-destaque-glow': hexParaRgba(dest10, ehEscuro ? 0.34 : 0.14),
    '--cor-secundaria-glow': hexParaRgba(ancoraClara, ehEscuro ? 0.09 : 0.25),

    // Artes nativas (SVGs + máscara alfa do barbeiro)
    '--cor-arte-tinta': arteTinta,
    '--cor-arte-secundaria': arteSecundaria,
    '--cor-arte-destaque': destaqueArte,
    '--cor-arte-fundo-sombra': hexParaRgba(ancoraEscura, ehEscuro ? 0.55 : 0.14),

    // Sobreposições de imagens
    '--cor-overlay-base': hexParaRgba(ancoraEscura, 0.86),
    '--cor-overlay-meio': hexParaRgba(ancoraEscura, 0.35),
    '--cor-overlay-destaque': hexParaRgba(dest10, 0.32),

    // Compatibilidade com classes utilitárias anteriores
    '--cor-primaria': dest10,
    '--cor-secundaria': destaqueLegivel,
  };
}
