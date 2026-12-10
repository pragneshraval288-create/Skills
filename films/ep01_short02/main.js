// Midnight Cel — Short 02 (9:16 Vertical, 1080x1920, 25.5s)
import { canvas, setSize, rgba, LWK, cel, poly } from './kit/cel.js';
import { clamp, lerp, seg, ss, eo } from '/core/lib.js';
import { makePost } from '/core/post/crt.js';
import { PAL } from './kit/pal_midnight.js';
import { kaiHead, renHead } from './kit/cast_rigs.js';
import { rain, splashes, speedLines, flare, steamCurls } from './kit/fx.js';
import { subSpans, srtCuesFromSpans, hud } from './kit/hud_subs.js';
import { buildAlleyPlates, drawVendingBooth } from './bg_alley.js';

const qs = new URLSearchParams(location.search);
const W = 1080, H = 1920;
const glCanvas = document.getElementById('gl');
glCanvas.width = W; glCanvas.height = H;
setSize(W, H);

const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H), [ovc, ov] = canvas(W, H);
const post = makePost(glCanvas);

await document.fonts.load('40px "Dela Gothic One"', 'NEVER FIGHT OVER 3AM RAMEN MIDNIGHT CEL EP 01');
await document.fonts.load('italic 800 40px Kanit');
await document.fonts.load('600 40px "Barlow SC"');
await document.fonts.load('700 40px "Barlow SC"');

const loadJson = async (u, f) => { try { const r = await fetch(u); return r.ok ? await r.json() : f; } catch { return f; } };
const VO = await loadJson('vo_cues.json', []);
const DURS = await loadJson('voices/dur.json', {});
const LIPS = await loadJson('voices/lip_env.json', {});
const DUR = 25.5;
const ENDCARD = 21.8;
const COIN_AT = 15.6;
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

function drawHook(text, subText, y = 220) {
  g.save();
  g.fillStyle = rgba('#0b1022', 0.90);
  g.beginPath(); g.roundRect(90, y - 54, 900, 108, 16); g.fill();
  g.strokeStyle = '#64f0ff'; g.lineWidth = 4; g.stroke();
  g.font = 'italic 800 44px Kanit'; g.fillStyle = '#ffd166';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, W / 2, y - 14);
  g.font = '700 26px "Barlow SC"'; g.fillStyle = '#78ecff';
  g.fillText(subText, W / 2, y + 32);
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

  if (t < 2.35) {
    // Hook: Steaming Last Ramen Cup Close-Up!
    g.drawImage(A.alley.night.c, -160, 0);
    e.drawImage(A.alley.night.e, -160, 0);
    drawVendingBooth(g, e, PAL.night, W / 2, H * 0.50, 1.78, { mode: 'idle', cupPresent: true });
    steamCurls(g, e, W / 2, H * 0.50 + 230, t, 1.6);
    rain(g, e, d12, { n: 180, ang: 0.22, a: 0.34 });
    drawHook('WHY YOU NEVER DUEL OVER 3AM RAMEN', 'MIDNIGHT CEL · EP 01', 220);
    texts.push({ id: 'hook2', text: 'WHY YOU NEVER DUEL OVER 3AM RAMEN', x0: 90, y0: 166, x1: 990, y1: 274 });
  } else if (t < 7.8) {
    // Kai Close-Up Vertical Bust (v01)
    g.drawImage(A.alley.night.c, -160, 0);
    e.drawImage(A.alley.night.e, -160, 0);
    drawVendingBooth(g, e, PAL.night, W * 0.68, H * 0.34, 0.92, { mode: 'idle', cupPresent: true });
    g.save(); g.translate(W * 0.48, H * 0.62); g.scale(2.4, 2.4);
    LWK.k = 0.72;
    kaiHead(g, PAL.night, { view: 'q', expr: 'determined', mouthOpen: lip('KAI', t), ph: qt * 0.5, wind: 0.35, skinRim: '#64f0ff' });
    LWK.k = 1; g.restore();
    rain(g, e, d12, { n: 170, ang: 0.22, a: 0.32 });
  } else if (t < 11.8) {
    // Ren Close-Up Vertical Bust (v02)
    g.drawImage(A.alley.night.c, -160, 0);
    e.drawImage(A.alley.night.e, -160, 0);
    g.save(); g.translate(W * 0.52, H * 0.56); g.scale(-2.45, 2.45);
    LWK.k = 0.72;
    renHead(g, PAL.night, { view: 'q', expr: 'smug', visor: 'glint', mouthOpen: lip('REN', t), ph: qt * 0.7, wind: 0.58, skinRim: '#ff5488' });
    LWK.k = 1; g.restore();
    rain(g, e, d12, { n: 170, ang: 0.22, a: 0.32 });
  } else if (t < COIN_AT) {
    // Vertical Split Close-Up Standoff (v04)
    g.fillStyle = '#0d0f1f'; g.fillRect(0, 0, W, H);
    g.save(); g.beginPath(); g.rect(0, 0, W, H * 0.49); g.clip();
    speedLines(g, d12, { type: 'horiz', col: '#2f65c4', n: 32, a: 0.35 });
    g.translate(W * 0.52, H * 0.32); g.scale(2.8, 2.8);
    LWK.k = 0.6; kaiHead(g, PAL.night, { view: 'q', expr: 'determined', sweat: true, ph: qt * 0.4, wind: 0.25, skinRim: '#64f0ff' }); LWK.k = 1;
    g.restore();

    g.save(); g.beginPath(); g.rect(0, H * 0.51, W, H * 0.49); g.clip();
    speedLines(g, d12 + 5, { type: 'horiz', col: '#cf3460', n: 32, a: 0.35 });
    g.translate(W * 0.48, H * 0.74); g.scale(-2.8, 2.8);
    LWK.k = 0.6; renHead(g, PAL.night, { view: 'q', expr: 'smug', visor: 'glint', mouthOpen: lip('REN', t), ph: qt * 0.6, wind: 0.45, skinRim: '#ff5488' }); LWK.k = 1;
    g.restore();

    g.fillStyle = '#fff'; g.fillRect(0, H * 0.5 - 5, W, 10);
    e.fillStyle = '#ff4a88'; e.fillRect(0, H * 0.5 - 8, W, 16);
    if (t >= 12.5 && t < 13.1) flare(e, W * 0.48, H * 0.74, 0.95, '#ffd166', { ghosts: false, streak: 480 });
  } else if (t < ENDCARD) {
    // Warm Amber Coin Truce (v10 + v11)
    g.drawImage(A.alley.warm.c, -160, 0);
    e.drawImage(A.alley.warm.e, -160, 0);
    drawVendingBooth(g, e, PAL.warm, W / 2, H * 0.32, 1.05, { mode: 'brew', cupPresent: true });
    steamCurls(g, e, W / 2, H * 0.32 + 145, t, 1.35, '#ffe8b8');

    g.save(); g.translate(W * 0.28, H * 0.64); g.scale(1.55, 1.55);
    kaiHead(g, PAL.warm, { view: 'q', expr: 'smileopen', mouthOpen: lip('KAI', t), ph: qt * 0.4, wind: 0.2, skinRim: '#ffd166' });
    g.restore();
    g.save(); g.translate(W * 0.72, H * 0.64); g.scale(-1.55, 1.55);
    renHead(g, PAL.warm, { view: 'q', expr: 'smileopen', visor: 'up', mouthOpen: lip('REN', t), ph: qt * 0.4, wind: 0.25, skinRim: '#ffd166' });
    g.restore();

    rain(g, e, d12, { n: 150, ang: 0.2, a: 0.24, col: '#ffe8c2' });
    if (t < COIN_AT + 0.3) {
      const fa = (1 - (t - COIN_AT) / 0.3) * 0.65;
      g.fillStyle = rgba('#ffd98a', fa); g.fillRect(0, 0, W, H);
    }
    over = { bloom: 0.85, halo: 0.22, tint: [1.04, 0.99, 0.92] };
  } else {
    g.drawImage(A.alley.warm.c, -160, 0);
    e.drawImage(A.alley.warm.e, -160, 0);
    g.fillStyle = rgba('#0b0f22', 0.65); g.fillRect(0, 0, W, H);
    g.font = 'italic 800 74px Kanit'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const e1 = 'NEXT SHIFT · EP 02';
    g.strokeStyle = '#120820'; g.lineWidth = 10; g.strokeText(e1, W / 2, H * 0.44);
    g.fillStyle = '#ffd166'; g.fillText(e1, W / 2, H * 0.44);
    g.font = '400 32px "Dela Gothic One"'; g.fillStyle = '#78ecff';
    const e2 = 'MIDNIGHT CEL · SUBSCRIBE';
    g.fillText(e2, W / 2, H * 0.51);
    texts.push({ id: 'end2_1', text: e1, x0: 120, y0: H * 0.44 - 44, x1: W - 120, y1: H * 0.44 + 44 });
    texts.push({ id: 'end2_2', text: e2, x0: 120, y0: H * 0.51 - 24, x1: W - 120, y1: H * 0.51 + 24 });
  }

  lastTexts = texts;
  if (qs.get('nosub')) ov.clearRect(0, 0, W, H);
  else hud(ov, t, SPANS, { endCut: ENDCARD });
  const raw = qs.get('raw') === '1';
  post.render(sc, gc, Math.round(t * 24), ovc, raw ? { bloom: 0, halo: 0, scan: 0, grille: 0, corner: 0, noiseA: 0, expo: 1 } : over);
}

window.EV = [
  { type: 'step', t: 2.3, v: 0.65 },
  { type: 'drop', t: 9.2, v: 0.7 },
  { type: 'glint', t: 12.5, v: 0.85 },
  { type: 'coin', t: COIN_AT, v: 0.95 },
  { type: 'ding', t: COIN_AT + 0.65, v: 0.85 },
];
window.TEXTS = () => lastTexts;
window.SUB_CUES = srtCuesFromSpans(SPANS);
window.render = render;
window.DUR = DUR;
window.POST = post;
render(parseFloat(qs.get('t') ?? '0'));
window.READY = true;
