// Midnight Cel — Atmospheric Effects (Rain cycle, steam curls, ryusen speed lines, lens flare, sparks)
import { rng, rgba, mix, TAU, W, H } from './cel.js';

export function rain(g, e, drawing, o = {}) {
  const R = rng(1200 + (drawing % 3) * 79 + (o.seed || 0));
  const w = o.wScreen || W, h = o.hScreen || H;
  const n = o.n ?? 200, ang = o.ang ?? .22, len = o.len ?? [45, 115], a = o.a ?? .34, col = o.col || '#b8dcff';
  const sx = Math.sin(ang), cy = Math.cos(ang);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = R() * (w + 320) - 160, y = R() * (h + 200) - 100, L = len[0] + R() * (len[1] - len[0]), near = R();
    g.strokeStyle = rgba(col, a * (.32 + near * .68)); g.lineWidth = .9 + near * (o.lw ?? 1.6);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - sx * L, y - cy * L); g.stroke();
    if (e && near > .84) {
      e.strokeStyle = rgba(col, .2); e.lineWidth = 2.2;
      e.beginPath(); e.moveTo(x, y); e.lineTo(x - sx * L, y - cy * L); e.stroke();
    }
  }
  g.restore();
}

export function splashes(g, drawing, y0, y1, n = 36, col = '#cfe6ff', seed = 0, wScreen = W) {
  const R = rng(700 + drawing * 19 + seed);
  g.save(); g.strokeStyle = rgba(col, .42); g.lineWidth = 1.4;
  for (let i = 0; i < n; i++) {
    const y = y0 + R() * (y1 - y0), s = .4 + (y - y0) / Math.max(1, y1 - y0) * 1.15, x = R() * wScreen;
    g.beginPath(); g.ellipse(x, y, 10 * s, 3 * s, 0, 0, TAU); g.stroke();
    g.beginPath();
    g.moveTo(x - 5 * s, y); g.lineTo(x - 8 * s, y - 9 * s);
    g.moveTo(x, y - 1); g.lineTo(x, y - 11 * s);
    g.moveTo(x + 5 * s, y); g.lineTo(x + 8 * s, y - 9 * s);
    g.stroke();
  }
  g.restore();
}

export function steamCurls(g, e, x, y, t, scale = 1, warm = '#fff6df') {
  g.save();
  for (let k = 0; k < 5; k++) {
    const phase = (t * .85 + k * .21) % 1;
    const rise = phase * 110 * scale, sway = Math.sin(phase * TAU + k * 1.4) * 16 * scale;
    const r = (10 + phase * 22) * scale;
    const alpha = Math.sin(phase * Math.PI) * .36;
    if (alpha <= .02) continue;
    g.fillStyle = rgba(warm, alpha);
    g.beginPath(); g.ellipse(x + sway + (k - 2) * 8 * scale, y - rise, r * 1.25, r * .72, sway * .02, 0, TAU); g.fill();
    if (e) {
      e.fillStyle = rgba(warm, alpha * .55);
      e.beginPath(); e.ellipse(x + sway + (k - 2) * 8 * scale, y - rise, r * 1.5, r * .9, 0, 0, TAU); e.fill();
    }
  }
  g.restore();
}

export function speedLines(g, drawing, o = {}) {
  const R = rng(3100 + drawing * 37 + (o.seed || 0));
  const col = o.col || '#ffffff', wScreen = o.wScreen || W, hScreen = o.hScreen || H;
  g.save();
  if (o.type === 'radial') {
    const n = o.n || 95, r1 = Math.hypot(wScreen, hScreen);
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, w = (.004 + R() * .018) * (o.wmul || 1), r0 = (o.r0 || 160) + R() * 240;
      g.fillStyle = rgba(col, (o.a || .82) * (.4 + R() * .6));
      g.beginPath();
      g.moveTo(o.cx + Math.cos(a) * r0, o.cy + Math.sin(a) * r0);
      g.lineTo(o.cx + Math.cos(a - w) * r1, o.cy + Math.sin(a - w) * r1);
      g.lineTo(o.cx + Math.cos(a + w) * r1, o.cy + Math.sin(a + w) * r1);
      g.fill();
    }
  } else {
    const n = o.n || 70;
    for (let i = 0; i < n; i++) {
      const y = R() * hScreen, L = 240 + R() * wScreen * .75, x = R() * (wScreen + L) - L, h = 1 + R() * (o.hmax || 7);
      const gr = g.createLinearGradient(x, 0, x + L, 0);
      gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.3, rgba(col, (o.a || .75) * (.4 + R() * .6))); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(x, y, L, h);
    }
  }
  g.restore();
}

export function flare(e, x, y, s = 1, col = '#8ff4ff', o = {}) {
  const wScreen = o.wScreen || W, hScreen = o.hScreen || H;
  e.save(); e.globalCompositeOperation = 'lighter';
  const core = e.createRadialGradient(x, y, 0, x, y, 160 * s);
  core.addColorStop(0, rgba('#ffffff', .95)); core.addColorStop(.14, rgba(col, .65)); core.addColorStop(1, rgba(col, 0));
  e.fillStyle = core; e.beginPath(); e.arc(x, y, 160 * s, 0, TAU); e.fill();
  const L = (o.streak ?? 820) * s, hh = 5 * s;
  const gr = e.createLinearGradient(x - L, 0, x + L, 0);
  gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(mix(col, '#ffffff', .6), .9)); gr.addColorStop(1, rgba(col, 0));
  e.fillStyle = gr; e.fillRect(x - L, y - hh, L * 2, hh * 2);
  e.fillStyle = rgba('#ffffff', .82); e.fillRect(x - L * .28, y - 1.2 * s, L * .56, 2.4 * s);
  const spikes = o.spikes ?? 6, rot = o.rot ?? .35;
  for (let k = 0; k < spikes; k++) {
    const a = rot + k * TAU / spikes, len = (k % 2 ? 140 : 270) * s;
    e.save(); e.translate(x, y); e.rotate(a);
    const sg = e.createLinearGradient(0, 0, len, 0); sg.addColorStop(0, rgba('#ffffff', .82)); sg.addColorStop(1, rgba(col, 0));
    e.fillStyle = sg; e.beginPath(); e.moveTo(0, -3 * s); e.lineTo(len, 0); e.lineTo(0, 3 * s); e.fill(); e.restore();
  }
  if (o.ghosts !== false) {
    const cx = wScreen / 2, cy = hScreen / 2, dx = cx - x, dy = cy - y;
    const G = [[.35, 36, '#7fffd4', .16], [.62, 20, '#ff8fc4', .2], [1.15, 62, '#8fb0ff', .1], [1.4, 26, '#ffe08a', .18]];
    for (const [k, r, c, a] of G) {
      const gx = x + dx * k * 2, gy = y + dy * k * 2;
      e.fillStyle = rgba(c, a * (o.ghostA ?? 1)); e.beginPath();
      for (let j = 0; j < 6; j++) { const aa = j * TAU / 6 + .3; e[j ? 'lineTo' : 'moveTo'](gx + Math.cos(aa) * r * s, gy + Math.sin(aa) * r * s); }
      e.fill();
    }
  }
  e.restore();
}

export function lamp(g, e, x, y, r, col, a = 1) {
  if (g) { g.fillStyle = mix(col, '#ffffff', .7); g.beginPath(); g.arc(x, y, r * .45, 0, TAU); g.fill(); }
  if (e) {
    const gr = e.createRadialGradient(x, y, 0, x, y, r * 3);
    gr.addColorStop(0, rgba(col, a)); gr.addColorStop(.32, rgba(col, a * .48)); gr.addColorStop(1, rgba(col, 0));
    e.fillStyle = gr; e.beginPath(); e.arc(x, y, r * 3, 0, TAU); e.fill();
  }
}

export function sparks(g, e, x, y, drawing, n = 14, col = '#ff4a68', rMax = 140) {
  const R = rng(4400 + drawing * 29);
  g.save();
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d0 = 18 + R() * rMax * .45, d1 = d0 + 18 + R() * rMax * .55;
    g.strokeStyle = mix(col, '#ffffff', R() * .6); g.lineWidth = 2.5 + R() * 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0);
    g.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); g.stroke();
    if (e) {
      e.strokeStyle = rgba(col, .7); e.lineWidth = 5;
      e.beginPath(); e.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0);
      e.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); e.stroke();
    }
  }
  g.restore();
}
