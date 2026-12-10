// Midnight Cel — Short 01 (9:16 Vertical, 1080x1920, 24.5s)
import { canvas, setSize, rgba, LWK } from './kit/cel.js';
import { clamp, lerp, seg, ss, eo, env } from '/core/lib.js';
import { makePost } from '/core/post/crt.js';
import { PAL } from './kit/pal_midnight.js';
import { kaiHead, renHead, platinumCard } from './kit/cast_rigs.js';
import { rain, speedLines, flare, sparks, steamCurls } from './kit/fx.js';
import { subSpans, srtCuesFromSpans, hud } from './kit/hud_subs.js';
import { buildAlleyPlates, drawVendingBooth } from './bg_alley.js';

const qs = new URLSearchParams(location.search);
const W = 1080, H = 1920;
const glCanvas = document.getElementById('gl');
glCanvas.width = W; glCanvas.height = H;
setSize(W, H);

const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H), [ovc, ov] = canvas(W, H);
const post = makePost(glCanvas);

await document.fonts.load('40px "Dela Gothic One"', 'POV 3AM ANIME POWER-UP FULL EP MIDNIGHT CEL');
await document.fonts.load('italic 800 40px Kanit');
await document.fonts.load('600 40px "Barlow SC"');
await document.fonts.load('700 40px "Barlow SC"');

const loadJson = async (u, f) => { try { const r = await fetch(u); return r.ok ? await r.json() : f; } catch { return f; } };
const VO = await loadJson('vo_cues.json', []);
const DURS = await loadJson('voices/dur.json', {});
const LIPS = await loadJson('voices/lip_env.json', {});
const DUR = 25.0;
const ENDCARD = 20.6;
const IMPACT = 7.80;
const DECLINED = 8.15;
const SPANS = subSpans(VO, DURS, ENDCARD);

const A = { alley: buildAlleyPlates(1400, H) };
const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
const q8  = t => Math.floor(t * 8 + 1e-6) / 8;

function lip(who, t) {
  const qt = q8(t);
  const v = VO.find(x => x.who === who && qt >= x.t && qt < x.t + (DURS[x.id] ?? 2));
  if (!v) return 0;
  const arr = LIPS[v.id];
  if (!arr || !arr.length) return 0.6;
  return arr[Math.min(arr.length - 1, Math.floor((qt - v.t) * 24))];
}

function drawHookPill(text, subText, cx, y) {
  g.save();
  g.fillStyle = rgba('#0b0e20', 0.90);
  g.beginPath(); g.roundRect(cx - 450, y - 54, 900, 108, 16); g.fill();
  g.strokeStyle = '#ff4a88'; g.lineWidth = 4; g.stroke();
  g.font = 'italic 800 48px Kanit'; g.fillStyle = '#ffd166';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, cx, y - 14);
  g.font = '700 26px "Barlow SC"'; g.fillStyle = '#78ecff';
  g.fillText(subText, cx, y + 32);
  g.restore();
}

let lastTexts = [];
function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  g.fillStyle = '#0d0c1c'; g.fillRect(0, 0, W, H);
  e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  const qt = q12(t), d12 = Math.floor(t * 12);
  const texts = [];
  let over = { bloom: 0.85, halo: 0.22, scan: 0.14, grille: 0.04 };

  if (t < 3.25) {
    // Kai Overdrive Vertical Yell
    g.fillStyle = '#180c2c'; g.fillRect(0, 0, W, H);
    speedLines(g, d12, { type: 'radial', cx: W / 2, cy: H * 0.48, col: '#ff4274', n: 90, r0: 140, a: 0.85 });
    g.save(); g.translate(W / 2 + Math.sin(qt * 38) * 6, H * 0.56); g.scale(2.45, 2.45);
    LWK.k = 0.72;
    kaiHead(g, PAL.overdrive, { view: 'front', expr: 'yell', mouthOpen: Math.max(0.5, lip('KAI', t)), ph: qt * 1.1, wind: 0.9, skinRim: '#64f0ff' });
    LWK.k = 1; g.restore();
    platinumCard(g, e, PAL.overdrive, W / 2, H * 0.34 + Math.sin(qt * 20) * 8, -0.14, 1.85, '#64f0ff');
    flare(e, W / 2, H * 0.34, 0.9, '#64f0ff', { ghosts: false, streak: 560 });
    drawHookPill('POV: 3AM ANIME POWER-UP', 'MIDNIGHT CEL · EP 01', W / 2, 220);
    texts.push({ id: 'hook1', text: 'POV: 3AM ANIME POWER-UP', x0: 90, y0: 166, x1: 990, y1: 274 });
    over = { bloom: 1.0, halo: 0.28 };
  } else if (t < 6.0) {
    // Ren dry counter in rain
    g.drawImage(A.alley.night.c, -160, 0);
    e.drawImage(A.alley.night.e, -160, 0);
    g.save(); g.translate(W / 2, H * 0.52); g.scale(-2.45, 2.45);
    LWK.k = 0.75;
    renHead(g, PAL.night, { view: 'q', expr: 'smug', visor: 'tilted', mouthOpen: lip('REN', t), ph: qt * 0.7, wind: 0.55, skinRim: '#ff5488' });
    LWK.k = 1; g.restore();
    rain(g, e, d12, { n: 180, ang: 0.22, a: 0.34 });
  } else if (t < IMPACT) {
    // Slow-mo Card Approach Silence
    const su = seg(t, 6.0, IMPACT);
    g.drawImage(A.alley.night.c, -160, 0);
    g.fillStyle = rgba('#0c0a18', 0.65); g.fillRect(0, 0, W, H);
    drawVendingBooth(g, e, PAL.overdrive, W / 2, H * 0.38, lerp(1.3, 1.65, ss(su)), { mode: 'idle', cupPresent: true });
    platinumCard(g, e, PAL.overdrive, W / 2, lerp(H * 0.74, H * 0.52, eo(su)), -0.08, 1.9, '#64f0ff');
  } else if (t < IMPACT + 0.09) {
    // 2-Frame Impact Frame!
    const inv = Math.floor((t - IMPACT) * 24) % 2 === 0;
    g.fillStyle = inv ? '#ffffff' : '#160b24'; g.fillRect(0, 0, W, H);
    speedLines(g, d12 + 40, { type: 'radial', cx: W / 2, cy: H * 0.48, col: inv ? '#160b24' : '#ffffff', n: 110, r0: 90, a: 0.95 });
    sparks(g, e, W / 2, H * 0.48, d12, 20, '#ff3d60', 340);
    platinumCard(g, e, PAL.overdrive, W / 2, H * 0.48, -0.1, 2.1, '#ffffff');
    over = { contrast: 0.45, sat: 0.2, bloom: 1.2 };
  } else if (t < 13.0) {
    // Hard Fluorescent Deadpan DECLINED
    g.fillStyle = '#182022'; g.fillRect(0, 0, W, H);
    drawVendingBooth(g, e, PAL.flat, W / 2, H * 0.48, 1.72, { mode: 'declined', mouthOpen: lip('BOT', t), cupPresent: true });
    over = { bloom: 0.36, halo: 0.06, sat: 0.8 };
  } else if (t < 15.6) {
    // Kai Extreme Shock Jawdrop
    g.fillStyle = '#182022'; g.fillRect(0, 0, W, H);
    speedLines(g, d12, { type: 'radial', cx: W / 2, cy: H * 0.48, col: '#3a4850', n: 64, r0: 140, a: 0.52 });
    g.save(); g.translate(W / 2 + (d12 % 2 ? 4 : -4), H * 0.54); g.scale(2.5, 2.5);
    LWK.k = 0.72;
    kaiHead(g, PAL.flat, { view: 'q', expr: 'jawdrop', mouthOpen: Math.max(0.7, lip('KAI', t)), sweat: true, wind: 0.05 });
    LWK.k = 1; g.restore();
    over = { bloom: 0.36, halo: 0.06, sat: 0.8 };
  } else if (t < ENDCARD) {
    // Bot upper + Deflated Kai lower + Total $2.50 Banner
    g.fillStyle = '#182022'; g.fillRect(0, 0, W, H);
    drawVendingBooth(g, e, PAL.flat, W / 2, H * 0.38, 1.32, { mode: 'declined', mouthOpen: lip('BOT', t), cupPresent: true });
    g.save(); g.translate(W / 2, H * 0.76); g.scale(1.8, 1.8);
    LWK.k = 0.82;
    kaiHead(g, PAL.flat, { view: 'front', expr: 'shock', sweat: true, wind: 0.02 });
    LWK.k = 1; g.restore();
    over = { bloom: 0.36, halo: 0.06, sat: 0.8 };
  } else {
    // Final Shorts End Card
    g.drawImage(A.alley.warm.c, -160, 0);
    e.drawImage(A.alley.warm.e, -160, 0);
    g.fillStyle = rgba('#0b0f22', 0.65); g.fillRect(0, 0, W, H);
    g.font = 'italic 800 72px Kanit'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const e1 = 'FULL EP ON CHANNEL';
    g.strokeStyle = '#120820'; g.lineWidth = 10; g.strokeText(e1, W / 2, H * 0.44);
    g.fillStyle = '#ffd166'; g.fillText(e1, W / 2, H * 0.44);
    g.font = '400 32px "Dela Gothic One"'; g.fillStyle = '#78ecff';
    const e2 = 'MIDNIGHT CEL · SUBSCRIBE';
    g.fillText(e2, W / 2, H * 0.51);
    texts.push({ id: 'end1', text: e1, x0: 120, y0: H * 0.44 - 44, x1: W - 120, y1: H * 0.44 + 44 });
    texts.push({ id: 'end2', text: e2, x0: 120, y0: H * 0.51 - 24, x1: W - 120, y1: H * 0.51 + 24 });
  }

  lastTexts = texts;
  if (qs.get('nosub')) ov.clearRect(0, 0, W, H);
  else hud(ov, t, SPANS, { endCut: ENDCARD });
  const raw = qs.get('raw') === '1';
  post.render(sc, gc, Math.round(t * 24), ovc, raw ? { bloom: 0, halo: 0, scan: 0, grille: 0, corner: 0, noiseA: 0, expo: 1 } : over);
}

window.EV = [
  { type: 'whoosh', t: 0.05, d: 0.45, v: 0.9 },
  { type: 'charge', t: 1.50, d: 1.50, v: 0.85 },
  { type: 'impact', t: IMPACT, v: 1.0 },
  { type: 'buzz', t: DECLINED, v: 0.95 },
  { type: 'tapestop', t: 24.1, d: 0.9, v: 0.8 },
];
window.TEXTS = () => lastTexts;
window.SUB_CUES = srtCuesFromSpans(SPANS);
window.render = render;
window.DUR = DUR;
window.POST = post;
render(parseFloat(qs.get('t') ?? '0'));
window.READY = true;
