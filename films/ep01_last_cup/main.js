// Midnight Cel EP01 — Main Entry Point & Render Contract (16:9 & test mode)
import { canvas, setSize } from './kit/cel.js';
import { makePost } from '/core/post/crt.js';
import { drawTest } from './kit/test_sheet.js';
import { subSpans, srtCuesFromSpans, hud } from './kit/hud_subs.js';
import { buildAlleyPlates } from './bg_alley.js';
import { buildShotRenderers, drawChromeTitle } from './shots.js';
import { DUR, BEAT, T, shotAt } from './story.js';

const qs = new URLSearchParams(location.search);
const glCanvas = document.getElementById('gl');
const W = innerWidth || 1920, H = innerHeight || 1080;
glCanvas.width = W; glCanvas.height = H;
setSize(W, H);

const [sc, g] = canvas(W, H);
const [gc, e] = canvas(W, H);
const [ovc, ov] = canvas(W, H);
const TEST = qs.get('test');
const post = makePost(glCanvas);

await document.fonts.load('40px "Dela Gothic One"', 'MIDNIGHT CEL EP 01 SUBSCRIBE');
await document.fonts.load('italic 800 40px Kanit');
await document.fonts.load('600 40px "Barlow SC"');
await document.fonts.load('700 40px "Barlow SC"');

const loadJson = async (url, fallback) => {
  try { const r = await fetch(url); return r.ok ? await r.json() : fallback; } catch { return fallback; }
};
const VO = await loadJson('vo_cues.json', []);
const DURS = await loadJson('voices/dur.json', {});
const LIPS = await loadJson('voices/lip_env.json', {});
const SPANS = subSpans(VO, DURS, T.endcard);

const A = { alley: buildAlleyPlates(2400, H) };
const SHOTS_FN = buildShotRenderers();

let lastTexts = [];
function render(t) {
  for (const x of [g, e]) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over'; x.filter = 'none';
  }
  g.fillStyle = '#0a0c18'; g.fillRect(0, 0, W, H);
  e.fillStyle = '#000000'; e.fillRect(0, 0, W, H);
  g._shotTexts = [];

  let over = {};
  if (TEST) {
    drawTest(g, e, t, TEST);
    ov.clearRect(0, 0, W, H);
  } else {
    const [, , name] = shotAt(t);
    const [t0, t1] = shotAt(t);
    const fn = SHOTS_FN[qs.get('shot') || name];
    if (fn) over = fn({ t, lt: t - t0, u: (t - t0) / Math.max(0.001, t1 - t0), g, e, A, vo: VO, durs: DURS, lips: LIPS }) || {};
    lastTexts = g._shotTexts || [];
    if (qs.get('nosub')) ov.clearRect(0, 0, W, H);
    else hud(ov, t, SPANS, { endCut: T.endcard });
  }

  const crt = { power: Math.min(1, t / T.powerDone), scan: 0.16, grille: 0.05 };
  const raw = qs.get('raw') === '1';
  post.render(sc, gc, Math.round(t * 24), ovc, raw ? {
    bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1,
    tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1,
  } : { ...crt, ...over });
}

function buildEvents() {
  const ev = [];
  const add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('crton', 0.02);
  add('step', 4.3, { pan: -0.35, v: 0.6 });
  add('step', 4.8, { pan: 0.35, v: 0.6 });
  add('thunder', T.thunder, { v: 0.95 });
  add('drop', T.drop, { pan: -0.25, v: 0.7 });
  add('stomach', T.stomach, { pan: -0.25, v: 0.85 });
  add('glint', T.glint, { pan: 0.25, v: 0.85 });
  add('whoosh', T.overdrive - 0.12, { d: 0.45, pan: -0.2, v: 0.9 });
  add('charge', T.overdrive + 1.5, { d: 1.6, pan: 0.1, v: 0.85 });
  add('impact', T.impact, { v: 1.0 });
  add('buzz', T.declined + 0.05, { v: 0.95 });
  add('coin', T.coin, { pan: 0.15, v: 0.95 });
  add('ding', T.ding, { pan: 0.0, v: 0.8 });
  add('tapestop', T.tapestop, { d: 1.0, v: 0.85 });
  return ev.sort((a, b) => a.t - b.t);
}

window.EV = buildEvents();
window.TEXTS = t => lastTexts;
window.SUB_CUES = srtCuesFromSpans(SPANS);
window.render = render;
window.DUR = DUR;
window.POST = post;

render(parseFloat(qs.get('t') ?? '0'));
window.READY = true;
