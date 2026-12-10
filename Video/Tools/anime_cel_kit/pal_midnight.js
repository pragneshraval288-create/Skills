// Midnight Cel — Colour Models (Iro Shitei per Mood/Time of Day)
// Cast-specific palettes so Kai (cobalt trench / spiky navy hair / amber cowlick),
// Ren (sleek plum-black bob / crimson scarf / amber visor), and Clerk-Bot 88 stay unmistakable.
import { hex } from './cel.js';

export const BASE = {
  // Kai
  kaiSkin:  { f: '#f5d2be', s: '#cf9282', h: '#fff0e6', l: '#4c2628' },
  kaiHair:  { f: '#243563', s: '#131d3b', h: '#6a8ee0', l: '#0c1124' },
  kaiTuft:  { f: '#f59f3d', s: '#b36319', h: '#ffe08a', l: '#3c1e0c' },
  kaiCoat:  { f: '#2e5ab5', s: '#193575', h: '#76a9ff', l: '#0e1d44' },
  kaiShirt: { f: '#edf1f8', s: '#aeb8cf', h: '#ffffff', l: '#323c58' },
  kaiTie:   { f: '#dc3b4b', s: '#8a1b2c', h: '#ff8a96', l: '#480a16' },
  kaiEye:   { f: '#2ba6e0', s: '#14588c', h: '#a6e8ff', l: '#0a2540' },

  // Ren
  renSkin:  { f: '#fbdcd2', s: '#d69d94', h: '#fff5f0', l: '#52292d' },
  renHair:  { f: '#361e4f', s: '#1d0f2e', h: '#9a5de0', l: '#12081f' },
  renCoat:  { f: '#2b2d3f', s: '#171825', h: '#5a5f80', l: '#0b0c14' },
  renScarf: { f: '#f2445e', s: '#a61c38', h: '#ff9cad', l: '#5a0a1e' },
  renVisor: { f: '#ffc342', s: '#d46b1a', h: '#ffffff', l: '#241822' },
  renEye:   { f: '#26c99b', s: '#117057', h: '#9effde', l: '#083329' },

  // Clerk-Bot 88 & Kiosk Props
  botCase:  { f: '#ddd5c5', s: '#938c82', h: '#f7f3eb', l: '#2f2b30' },
  botTrim:  { f: '#494e5e', s: '#252834', h: '#848ca6', l: '#101218' },
  card:     { f: '#d9e6f7', s: '#6a88b5', h: '#ffffff', l: '#1e3050' },
  cup:      { f: '#f7f3eb', s: '#b7b0aa', h: '#ffffff', l: '#3c2424' },
  cupBand:  { f: '#e63946', s: '#941926', h: '#ff9199', l: '#4c0a14' },

  // Shared facial / highlight colours
  blush: '#ff8b94',
  lash: '#150d1f',
  white_eye: '#fcf9ff',
  mouth: '#8a2d40',
  neonCyan: '#64f0ff',
  neonAmber: '#ffb84d',
  neonRed: '#ff425e',
};

const mul = (c, m) => {
  const v = hex(c);
  return '#' + v.map((x, i) => Math.max(0, Math.min(255, Math.round(x * m[i]))).toString(16).padStart(2, '0')).join('');
};

export const LIGHTS = {
  day:       { lit: [1.00, 1.00, 1.00], shade: [1.00, 1.00, 1.00], line: [1.00, 1.00, 1.00] },
  night:     { lit: [0.80, 0.78, 1.00], shade: [0.60, 0.56, 0.94], line: [0.82, 0.74, 1.08] },
  overdrive: { lit: [0.92, 0.76, 0.98], shade: [0.58, 0.36, 0.74], line: [0.95, 0.45, 0.85] },
  flat:      { lit: [0.86, 0.94, 0.96], shade: [0.68, 0.76, 0.82], line: [0.88, 0.92, 1.00] },
  warm:      { lit: [1.04, 0.94, 0.82], shade: [0.86, 0.70, 0.76], line: [1.00, 0.84, 0.78] },
  sil:       { lit: [0.18, 0.16, 0.28], shade: [0.12, 0.10, 0.22], line: [0.24, 0.20, 0.42] },
};

export function palette(name) {
  const L = LIGHTS[name], out = {};
  for (const [k, v] of Object.entries(BASE)) {
    if (typeof v === 'string') { out[k] = mul(v, L.lit); continue; }
    out[k] = {};
    for (const [kk, c] of Object.entries(v)) {
      out[k][kk] = mul(c, kk === 's' ? L.shade : kk === 'l' ? L.line : L.lit);
    }
  }
  return out;
}

export const PAL = {
  day: palette('day'),
  night: palette('night'),
  overdrive: palette('overdrive'),
  flat: palette('flat'),
  warm: palette('warm'),
  sil: palette('sil'),
};

// Hand-tuned night / warm skins per STYLE.md §3 & §9 so faces never turn muddy magenta or flat chalk
Object.assign(PAL.night.kaiSkin, { f: '#e6c3b6', s: '#8f7ba8', h: '#fff0ea', l: '#3c1e2e' });
Object.assign(PAL.night.renSkin, { f: '#eed0cb', s: '#9580b2', h: '#fff4f5', l: '#422034' });
Object.assign(PAL.overdrive.kaiSkin, { f: '#f0ccc4', s: '#7d4a84', h: '#ffffff', l: '#3a1638' });
Object.assign(PAL.overdrive.renSkin, { f: '#f5d6d0', s: '#824c8a', h: '#ffffff', l: '#3f183d' });
Object.assign(PAL.flat.kaiSkin, { f: '#dfd2ca', s: '#8e96a8', h: '#f8fafc', l: '#2e303e' });
Object.assign(PAL.flat.renSkin, { f: '#e6dad4', s: '#949cb0', h: '#ffffff', l: '#323442' });
Object.assign(PAL.warm.kaiSkin, { f: '#f6d4bc', s: '#b87f7c', h: '#fff4df', l: '#4c241e' });
Object.assign(PAL.warm.kaiHair, { f: '#253461', s: '#131d3b', h: '#789de8', l: '#0c1124' });
Object.assign(PAL.warm.renSkin, { f: '#fadece', s: '#bd8588', h: '#fff7ea', l: '#502624' });
PAL.night.blush = '#e27f96';
PAL.warm.blush = '#ff9286';
