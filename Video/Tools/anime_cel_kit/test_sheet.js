// Midnight Cel — Model Sheet & Lighting Comparison Test Mode (?test=model or ?test=cast)
import { cel, LWK } from './cel.js';
import { PAL } from './pal_midnight.js';
import { kaiHead, renHead, clerkBot, ramenCup, platinumCard } from './cast_rigs.js';

function cell(g, x, y, w, h, label, bgCol, fn) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = bgCol; g.fillRect(x, y, w, h);
  fn(); g.restore();
  g.strokeStyle = '#6c6678'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = bgCol === '#121322' ? '#d9e4ff' : '#2a2438';
  g.font = '700 24px "Barlow SC"'; g.textAlign = 'left'; g.textBaseline = 'top';
  g.fillText(label, x + 14, y + 10);
}

export function drawTest(g, e, t, mode = 'model') {
  const W = g.canvas.width, H = g.canvas.height;
  g.fillStyle = '#cfcad6'; g.fillRect(0, 0, W, H);
  if (mode === 'model') {
    g.fillStyle = '#1b1628';
    g.font = 'italic 800 38px Kanit'; g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillText('MIDNIGHT CEL — CAST MODEL SHEET', 24, 12);
    g.font = '600 22px "Barlow SC"';
    g.fillText('Original 80s Cel Rigs · Neutral Day vs Night Neon Grading', 760, 22);

    const row1 = [
      ['KAI · 3/4 DETERMINED', '#e4e0e8', () => { g.translate(220, 290); g.scale(1.32, 1.32); kaiHead(g, PAL.day, { view: 'q', expr: 'determined', wind: .2 }); }],
      ['KAI · FRONT YELL (CARD)', '#e4e0e8', () => { g.translate(220 + 480, 290); g.scale(1.32, 1.32); kaiHead(g, PAL.day, { view: 'front', expr: 'yell', mouthOpen: .8, wind: .2 }); }],
      ['KAI · JAW DROP (NIGHT)', '#121322', () => { g.translate(220 + 960, 290); g.scale(1.32, 1.32); kaiHead(g, PAL.night, { view: 'q', expr: 'jawdrop', wind: .2, skinRim: '#64f0ff' }); }],
      ['REN · 3/4 VISOR GLINT', '#e4e0e8', () => { g.translate(220 + 1440, 290); g.scale(1.32, 1.32); renHead(g, PAL.day, { view: 'q', expr: 'smug', visor: 'glint', ph: t * .6, wind: .35 }); }],
    ];
    row1.forEach(([lab, bg, fn], i) => cell(g, i * 480, 68, 480, 500, lab, bg, fn));

    const row2 = [
      ['REN · TILTED VISOR (NIGHT)', '#121322', () => { g.translate(240, 810); g.scale(1.3, 1.3); renHead(g, PAL.night, { view: 'q', expr: 'smileopen', visor: 'tilted', wind: .35, skinRim: '#ff708c' }); }],
      ['REN · PROFILE SCARF', '#e4e0e8', () => { g.translate(240 + 480, 810); g.scale(1.3, 1.3); renHead(g, PAL.day, { view: 'side', expr: 'neutral', visor: 'on', wind: .5 }); }],
      ['CLERK-BOT 88 · DECLINED', '#121322', () => {
        g.save(); g.translate(240 + 960, 825); g.scale(1.18, 1.18);
        e.save(); e.translate(240 + 960, 825); e.scale(1.18, 1.18);
        clerkBot(g, e, PAL.night, { mode: 'declined' });
        e.restore(); g.restore();
      }],
      ['PROPS · HOT CUP + CARD', '#121322', () => {
        ramenCup(g, e, PAL.warm, 1440 + 165, 840, 1.4);
        platinumCard(g, e, PAL.night, 1440 + 345, 840, -0.18, 1.15, '#64f0ff');
      }],
    ];
    row2.forEach(([lab, bg, fn], i) => cell(g, i * 480, 576, 480, 504, lab, bg, fn));
  }
}
