// Midnight Cel — Subtitle & Speaker Badge Overlay (adapts cleanly to 16:9 1920x1080 and 9:16 1080x1920)
import { rgba } from './cel.js';

const SPEAKER_META = {
  KAI: { tag: 'KAI', col: '#78ecff', bg: '#091824' },
  REN: { tag: 'REN', col: '#ff708c', bg: '#220914' },
  BOT: { tag: 'BOT-88', col: '#ffd166', bg: '#1e1608' },
};

export function subSpans(vo, durs, endCut = 9999) {
  const S = vo.map(v => {
    const d = durs[v.id] ?? Math.max(1.2, v.text.length * 0.068);
    return { ...v, a: Math.max(0, v.t - 0.04), b: Math.min(endCut, v.t + Math.max(d + 0.55, 1.85)) };
  });
  for (let i = 0; i < S.length - 1; i++) {
    S[i].b = Math.min(S[i].b, S[i + 1].a);
  }
  return S;
}

export function srtCuesFromSpans(spans) {
  return spans.map(s => ({ t0: +s.a.toFixed(3), t1: +s.b.toFixed(3), text: `${s.who}: ${s.text}` }));
}

function wrapLines(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function hud(c, t, spans, opts = {}) {
  const W = c.canvas.width, H = c.canvas.height;
  c.clearRect(0, 0, W, H);
  if (opts.endCut != null && t >= opts.endCut) return;
  const v = spans.find(s => t >= s.a && t < s.b);
  if (!v) return;

  const isVert = H > W;
  const fontSize = isVert ? 46 : 52;
  const baseY = isVert ? H - 300 : H - 96;
  const meta = SPEAKER_META[v.who] || SPEAKER_META.KAI;

  c.save();
  c.font = `600 ${fontSize}px "Barlow SC"`;
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  const maxTextW = isVert ? W - 120 : W - 340;
  const lines = wrapLines(c, v.text, maxTextW);
  const lineH = fontSize * 1.18;

  if (isVert) {
    // Centered speaker badge directly above wrapped vertical subtitles (avoids Shorts bottom UI chrome!)
    const pillW = 132, pillH = 38;
    const totalH = lines.length * lineH;
    const pillY = baseY - totalH / 2 - 44;
    const pillX = (W - pillW) / 2;
    c.fillStyle = rgba(meta.bg, .85);
    c.beginPath(); c.roundRect(pillX, pillY, pillW, pillH, 8); c.fill();
    c.strokeStyle = meta.col; c.lineWidth = 2.5; c.stroke();
    c.font = '700 24px "Barlow SC"'; c.fillStyle = meta.col; c.textAlign = 'center';
    c.fillText(meta.tag, W / 2, pillY + pillH / 2 + 1);

    c.font = `600 ${fontSize}px "Barlow SC"`;
    lines.forEach((ln, idx) => {
      const ly = baseY - ((lines.length - 1) * lineH) / 2 + idx * lineH;
      c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
      c.strokeStyle = '#120b18'; c.lineWidth = 10; c.strokeText(ln, W / 2, ly);
      c.shadowColor = 'transparent';
      c.fillStyle = v.who === 'BOT' ? '#ffe08a' : '#fff2b2';
      c.fillText(ln, W / 2, ly);
    });
  } else {
    let fz = 48;
    c.font = `600 ${fz}px "Barlow SC"`;
    const ln = lines.join(' ');
    let tw = c.measureText(ln).width;
    const pillW = 112, gap = 18;
    const maxTotal = W - 180;
    while (tw + pillW + gap > maxTotal && fz > 32) {
      fz -= 2;
      c.font = `600 ${fz}px "Barlow SC"`;
      tw = c.measureText(ln).width;
    }
    const totalW = pillW + gap + tw;
    const startX = (W - totalW) / 2;
    const pillY = baseY - 22;

    c.fillStyle = rgba(meta.bg, .86);
    c.beginPath(); c.roundRect(startX, pillY, pillW, 44, 8); c.fill();
    c.strokeStyle = meta.col; c.lineWidth = 2.5; c.stroke();
    c.font = '700 24px "Barlow SC"'; c.fillStyle = meta.col; c.textAlign = 'center';
    c.fillText(meta.tag, startX + pillW / 2, baseY + 1);

    c.font = `600 ${fz}px "Barlow SC"`; c.textAlign = 'left';
    const tx = startX + pillW + gap;
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
    c.strokeStyle = '#120b18'; c.lineWidth = 9; c.strokeText(ln, tx, baseY);
    c.shadowColor = 'transparent';
    c.fillStyle = v.who === 'BOT' ? '#ffe08a' : (v.who === 'REN' ? '#ffd9e2' : '#fff2b2');
    c.fillText(ln, tx, baseY);
  }
  c.restore();
}
