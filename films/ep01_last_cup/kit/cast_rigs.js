// Midnight Cel — Original Cast Character Rigs (Kai, Ren, Clerk-Bot 88, Hot Ramen Cup & Platinum Card)
// Strictly original geometry & silhouettes. Supports 3 angles (front / q / side) + WAV-driven mouthOpen lip-sync.
import { cel, path, poly, ribbon, flutter, line, TAU, rgba, mix, LWK } from './cel.js';

const LW = 1.6, LS = LW * .76, LH = LW * 1.05, LP = LW * 1.25;

export const EXPR = {
  neutral:    { open: 1.00, lid: 0.05, brow: [0, 0, 2],     mouth: 'closed' },
  determined: { open: 0.88, lid: 0.36, brow: [8, -5, 1],    mouth: 'set',       look: [.25, 0] },
  smug:       { open: 0.76, lid: 0.28, brow: [-2, 5, 2.5],  mouth: 'smile',     look: [.15, .05] },
  talk:       { open: 0.96, lid: 0.08, brow: [0, -1, 2.5],  mouth: 'talk' },
  yell:       { open: 0.96, lid: 0.24, brow: [11, -7, 1.5], mouth: 'yell',      iris: .82 },
  shock:      { open: 1.18, lid: -.26, brow: [-10, -8, 5],  mouth: 'oh',        iris: .58, sweat: true },
  jawdrop:    { open: 1.24, lid: -.28, brow: [-13, -10, 5], mouth: 'jawdrop',   iris: .46, sweat: true },
  smile:      { open: 0.72, lid: 0.12, brow: [-3, -1, 3],   mouth: 'smile',     smileEyes: true },
  smileopen:  { open: 0.74, lid: 0.10, brow: [-4, -2, 3],   mouth: 'smileopen', smileEyes: true },
  closed:     { open: 0.00, lid: 0.00, brow: [0, 0, 2],     mouth: 'closed' },
};

function resolveMouth(baseType, mouthOpen) {
  if (mouthOpen == null) return baseType;
  if (mouthOpen > .58) return baseType === 'jawdrop' ? 'jawdrop' : (baseType === 'yell' ? 'yell' : 'smileopen');
  if (mouthOpen > .22) return 'talk';
  if (baseType === 'smile' || baseType === 'smileopen') return 'smile';
  if (baseType === 'oh' || baseType === 'jawdrop') return 'oh';
  return baseType === 'set' ? 'set' : 'closed';
}

function lock(x0, y0, x1, y1, tx, ty, bend = 0) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = tx - mx, dy = ty - my;
  const L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return [
    [x0, y0],
    [x0 + dx * .52 + nx * bend, y0 + dy * .52 + ny * bend],
    [tx, ty, 1],
    [x1 + dx * .48 + nx * bend * .7, y1 + dy * .48 + ny * bend * .7],
    [x1, y1],
  ];
}

function eye(g, skinP, eyeP, whiteCol, lashCol, cx, cy, w, h, dir, fs, E, o = {}) {
  const open = Math.max(0, E.open ?? 1), lid = E.lid || 0, W2 = w / 2;
  const X = u => cx + dir * u * W2;
  const inY = cy + h * .1, outY = cy - h * .06 - (E.smileEyes ? h * .06 : 0);
  const topY = cy - h * .48 * open + lid * h * .34;
  const botY = cy + h * .46 * Math.min(1, open + .24) - (E.smileEyes ? h * .32 : 0);

  if (open > .09) {
    const WP = path([[X(-1), inY, 1], [X(-.4), topY + h * .05], [X(.35), topY], [X(1), outY, 1], [X(.45), botY], [X(-.4), botY - h * .02]], true);
    g.save(); g.clip(WP);
    g.fillStyle = whiteCol; g.fill(WP);
    g.fillStyle = mix(whiteCol, skinP.s, .52); g.fillRect(cx - w, topY - 6, w * 2, h * .22 + 6);

    const sc = E.iris || 1, iw = w * .25 * sc * (fs < 1 ? .9 : 1), ih = h * .45 * sc;
    const ix = cx + dir * W2 * .04 + (E.look?.[0] || 0) * w * .16;
    const iy = cy + h * .08 + (E.look?.[1] || 0) * h * .14;
    const IR = new Path2D(); IR.ellipse(ix, iy, iw, ih, 0, 0, TAU);
    g.fillStyle = eyeP.f; g.fill(IR);
    g.save(); g.clip(IR);
    g.fillStyle = eyeP.s; g.fillRect(ix - iw, iy - ih, iw * 2, ih * .95);
    g.fillStyle = mix(eyeP.s, lashCol, .48); g.fillRect(ix - iw, iy - ih, iw * 2, ih * .36);
    g.fillStyle = mix(eyeP.l, lashCol, .35); g.beginPath(); g.ellipse(ix, iy - ih * .02, iw * .44, ih * .5, 0, 0, TAU); g.fill();
    g.fillStyle = eyeP.h; g.beginPath(); g.ellipse(ix, iy + ih * .92, iw * 1.05, ih * .5, 0, 0, TAU); g.fill();
    if (E.reflect) {
      g.strokeStyle = rgba(E.reflect, .85); g.lineWidth = iw * .2;
      g.beginPath(); g.arc(ix, iy, ih * .7, .25, 1.35); g.stroke();
    }
    g.restore();
    g.strokeStyle = mix(eyeP.l, lashCol, .5); g.lineWidth = LW * .75 * LWK.k; g.stroke(IR);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(ix - dir * iw * .34, iy - ih * .34, iw * .42, ih * .26, -.45 * dir, 0, TAU); g.fill();
    g.beginPath(); g.arc(ix + dir * iw * .4, iy + ih * .32, iw * .18, 0, TAU); g.fill();
    g.restore();

    line(g, [[X(.95), outY + h * .12], [X(.5), botY + 1], [X(.05), botY + 1.5]], mix(skinP.l, skinP.f, .35), LS * .8);
    const t = h * .18;
    cel(g, [
      [X(-1.02), inY + 1, 1], [X(-.4), topY + h * .05 - t * .55], [X(.35), topY - t * .75],
      [X(.95), outY - t], [X(1.22), outY - t * 1.9, 1], [X(1.02), outY + t * .45],
      [X(.35), topY + t * .4], [X(-.4), topY + h * .05 + t * .32], [X(-.98), inY + t * .55, 1],
    ], { f: lashCol });
    if (o.lashes) {
      for (let k = 0; k < 2; k++) {
        const u = .65 + k * .22, bx = X(u), by = topY + (outY - topY) * ((u - .35) / .65) - t * .45;
        cel(g, [[bx - dir * 2, by, 1], [bx + dir * (5 + k * 3), by - h * (.15 + k * .05), 1], [bx + dir * 3, by + 1, 1]], { f: lashCol });
      }
    }
    line(g, [[X(-.25), topY - h * .22], [X(.45), topY - h * .24], [X(.98), outY - h * .28]], mix(skinP.l, skinP.f, .32), LS * .85);
  } else {
    const t = h * .18;
    cel(g, [[X(-1), inY, 1], [X(0), cy + h * .22], [X(1.04), outY + h * .04], [X(1.18), outY - t * .8, 1], [X(1), outY + t * .75], [X(0), cy + h * .22 + t * .75], [X(-.98), inY + t * .5, 1]], { f: lashCol });
  }
}

function eyeSide(g, skinP, eyeP, whiteCol, lashCol, cx, cy, w, h, E) {
  const open = Math.max(0, E.open ?? 1), lid = E.lid || 0;
  const topY = cy - h * .48 * open + lid * h * .34, front = cx + w * .52, back = cx - w * .48;
  const botY = cy + h * .46 - (E.smileEyes ? h * .28 : 0);
  if (open > .09) {
    const WP = path([[back, cy - h * .12, 1], [cx - w * .08, topY], [front, cy + h * .06, 1], [cx, botY]], true);
    g.save(); g.clip(WP); g.fillStyle = whiteCol; g.fill(WP);
    const ix = cx + w * .22, iy = cy + h * .1, iw = w * .24, ih = h * .45;
    g.fillStyle = eyeP.f; g.beginPath(); g.ellipse(ix, iy, iw, ih, 0, 0, TAU); g.fill();
    g.fillStyle = eyeP.s; g.fillRect(ix - iw, iy - ih, iw * 2, ih * .95);
    g.fillStyle = eyeP.h; g.beginPath(); g.ellipse(ix, iy + ih * .9, iw, ih * .48, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - iw * .12, iy - ih * .32, iw * .45, ih * .24, 0, 0, TAU); g.fill();
    g.restore();
    const t = h * .16;
    cel(g, [[back - w * .3, cy - h * .28 - t, 1], [cx - w * .08, topY - t * .55], [front + w * .04, cy + h * .02, 1], [cx - w * .08, topY + t * .45], [back, cy - h * .06, 1]], { f: lashCol });
    line(g, [[cx - w * .15, botY], [front - w * .08, cy + h * .26]], mix(skinP.l, skinP.f, .3), LS * .8);
  } else {
    cel(g, [[back - w * .28, cy - h * .12, 1], [cx, cy + h * .2], [front, cy + h * .08, 1], [cx, cy + h * .28], [back, cy + h * .02, 1]], { f: lashCol });
  }
}

function brow(g, col, ix, iy, ox, oy, B, thick = 1.6) {
  const a = [ix, iy + B[0]], c = [ox, oy + B[1]], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - B[2]];
  cel(g, [[a[0], a[1] - thick, 1], [m[0], m[1] - thick * 1.1], [c[0], c[1] - .3, 1], [m[0], m[1] + thick * .9], [a[0], a[1] + thick, 1]], { f: col });
}

function mouth(g, skinP, mouthCol, cx, cy, w, type, fs = 1) {
  const L = cx - w / 2, R = cx + w / 2 * fs, lc = skinP.l;
  const lowerLip = (y, ww) => line(g, [[cx - ww * .55, y], [cx + ww * .5, y]], mix(lc, skinP.f, .5), LS * .75);
  if (type === 'closed' || type === 'set') {
    const dn = type === 'set' ? 2.0 : 0;
    line(g, [[L, cy + dn], [cx - w * .1, cy - .5], [cx + w * .08, cy + .2], [R, cy + dn]], lc, LS * 1.1);
    lowerLip(cy + 5.5, w * .2);
  } else if (type === 'smile') {
    line(g, [[L - 1, cy - 2.5], [cx - w * .12, cy + 2], [cx + w * .12, cy + 2], [R + 1, cy - 2.5]], lc, LS * 1.05);
    lowerLip(cy + 6.5, w * .16);
  } else {
    let pts, teeth = 0, tongue = 0, bot;
    if (type === 'jawdrop') {
      pts = [[L - 2, cy - 2, 1], [cx, cy - 4], [R + 2, cy - 2, 1], [cx + w * .34, cy + 22], [cx, cy + 32], [cx - w * .34, cy + 22]];
      teeth = 1; tongue = 1; bot = cy + 32;
    } else if (type === 'yell') {
      pts = [[L - 2, cy - 1, 1], [cx, cy - 3], [R + 2, cy - 1, 1], [cx + w * .28, cy + 16], [cx, cy + 21], [cx - w * .28, cy + 16]];
      teeth = 1; tongue = 1; bot = cy + 21;
    } else if (type === 'smileopen') {
      pts = [[L - 1, cy - 3, 1], [cx, cy - 2], [R + 1, cy - 3, 1], [cx + w * .2, cy + 7], [cx, cy + 11], [cx - w * .22, cy + 7]];
      teeth = 1; tongue = 1; bot = cy + 11;
    } else if (type === 'oh') {
      pts = [[cx - w * .26, cy + 3], [cx, cy - 4], [cx + w * .24, cy + 3], [cx + w * .18, cy + 16], [cx - w * .18, cy + 16]];
      bot = cy + 16;
    } else {
      pts = [[L + 2, cy, 1], [cx, cy - 1], [R - 2, cy, 1], [cx + w * .14, cy + 9], [cx - w * .14, cy + 9]];
      tongue = .8; bot = cy + 9;
    }
    const MP = path(pts, true);
    g.save(); g.clip(MP);
    g.fillStyle = '#4e1624'; g.fill(MP);
    if (tongue) { g.fillStyle = mouthCol; g.beginPath(); g.ellipse(cx, bot + 1, w * .3, 7, 0, 0, TAU); g.fill(); }
    if (teeth) { g.fillStyle = '#ffffff'; g.fillRect(cx - w, cy - 8, w * 2, 10); }
    g.restore();
    g.strokeStyle = lc; g.lineWidth = LS * 1.05 * LWK.k; g.lineJoin = 'round'; g.stroke(MP);
    lowerLip(bot + 4.5, w * .14);
  }
}

function drawSweat(g, x, y) {
  cel(g, [[x, y - 18, 1], [x + 8, y], [x, y + 7], [x - 8, y]], {
    f: '#e8f9ff', l: '#426696', lw: LS, h: '#ffffff', hi: [[[x - 3, y - 3], [x - 1, y - 8], [x - 4, y + 2]]],
  });
}

function ear(g, skinP, x, y, s = 1) {
  cel(g, [[x - 8 * s, y - 16 * s], [x + 8 * s, y - 12 * s], [x + 9 * s, y + 10 * s], [x - 2 * s, y + 18 * s], [x - 10 * s, y + 4 * s]], {
    f: skinP.s, s: mix(skinP.s, skinP.l, .28), so: [-3 * s, 2 * s], l: skinP.l, lw: LS,
  });
}

function hairHalo(g, hairP, cx, cy, rx, ry, a0, a1, th, teeth) {
  const up = [], dn = [];
  for (let i = 0; i <= teeth * 2; i++) {
    const u = i / (teeth * 2), a = a0 + (a1 - a0) * u;
    const env = Math.sin(u * Math.PI) * .72 + .28;
    up.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    const depth = th * env * (i % 2 ? 1.85 : .55);
    dn.push([cx + Math.cos(a) * (rx - depth * .14), cy + Math.sin(a) * ry + depth]);
  }
  g.fillStyle = mix(hairP.h, '#ffffff', .28);
  g.beginPath();
  up.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
  for (let i = dn.length - 1; i >= 0; i--) g.lineTo(dn[i][0], dn[i][1]);
  g.closePath(); g.fill();
}

// ======================= CHARACTER 1: KAI (Rookie Salaryman Courier) =======================
// Cobalt trench coat, crooked crimson tie, spiky dark-navy hair + amber lightning cowlick, cyan eyes
const KAI_VIEWS = {
  front: {
    face: [[-66, -38], [-68, 6], [-64, 38], [-56, 66], [-42, 90], [-22, 108], [0, 116], [22, 108], [42, 90], [56, 66], [64, 38], [68, 6], [66, -38], [36, -62], [-36, -62]],
    neck: [[-30, 78], [30, 78], [34, 142], [-34, 142]],
    chinShadow: [[-42, 74], [42, 74], [42, 94], [22, 108], [0, 116], [-22, 108], [-42, 94]],
    farShade: [[90, 26], [90, 122], [24, 110], [44, 92], [56, 68], [62, 46], [66, 26]],
    eyes: [{ x: -37, y: 20, w: 38, h: 32, dir: -1, fs: 1 }, { x: 37, y: 20, w: 38, h: 32, dir: 1, fs: 1 }],
    brows: [[-15, -6, -56, -4], [15, -6, 56, -4]],
    nose: s => g => { g.fillStyle = s.s; g.beginPath(); g.moveTo(2, 36); g.lineTo(7, 54); g.lineTo(-1, 56); g.closePath(); g.fill(); line(g, [[-4, 56], [4, 56.5]], s.l, LS); },
    mouth: { x: 0, y: 76, w: 28, fs: 1 },
    sweatPos: [-64, -14],
  },
  q: {
    face: [[-64, -42], [-68, -2], [-66, 32], [-60, 62], [-44, 88], [-22, 106], [6, 116], [26, 110], [40, 94], [48, 78], [50, 64], [55, 46], [56, 30], [50, 16], [54, 0], [55, -38], [18, -62], [-36, -62]],
    neck: [[-38, 68], [14, 92], [18, 142], [-42, 142]],
    chinShadow: [[-48, 64], [22, 64], [22, 96], [6, 116], [-22, 106], [-48, 88]],
    farShade: [[90, 30], [90, 120], [18, 114], [36, 98], [43, 82], [47, 68], [50, 54], [53, 42], [56, 30]],
    eyes: [{ x: -20, y: 20, w: 42, h: 34, dir: -1, fs: 1 }, { x: 35, y: 18, w: 25, h: 32, dir: 1, fs: .6 }],
    brows: [[0, -4, -44, -2], [24, -6, 50, -1]],
    nose: s => g => { g.fillStyle = s.s; g.beginPath(); g.moveTo(42, 40); g.lineTo(47, 52); g.lineTo(40, 56); g.lineTo(39, 49); g.closePath(); g.fill(); line(g, [[38, 56.5], [45, 53]], s.l, LS); },
    mouth: { x: 24, y: 77, w: 26, fs: .72 },
    sweatPos: [-60, -14],
  },
  side: {
    face: [[60, -48], [72, -22], [75, -2], [70, 14], [75, 30], [85, 48, 1], [77, 53], [79, 60], [81, 66], [76, 71], [79, 76], [73, 86], [76, 98, 1], [62, 112], [30, 108], [4, 90], [-8, 60], [-10, 20], [18, -50]],
    neck: [[-12, 62], [18, 102], [14, 130], [-36, 130]],
    chinShadow: [[-20, 60], [50, 60], [62, 112], [30, 108], [4, 90]],
    farShade: [[-40, -60], [8, -60], [2, 0], [-4, 40], [0, 70], [-40, 90]],
    eyes: [{ x: 58, y: 20, w: 26, h: 33, side: true }],
    brows: [[50, -4, 72, -3]],
    nose: s => g => { line(g, [[72, 50], [77, 51]], s.l, LS); },
    mouth: null,
    sweatPos: [38, -14],
  },
};

const KAI_HAIR = {
  front: {
    back: [[-80, -24], [-86, 18], [-74, 50], [-56, 36], [56, 36], [74, 50], [86, 18], [80, -24], [0, -64]],
    cap: [[-84, 8], [-94, -36], [-72, -88], [-22, -106], [22, -106], [72, -88], [94, -36], [84, 8], [64, -26], [0, -54], [-64, -26]],
    spikes: [[-74, -56, -106, -74], [-42, -92, -60, -130], [16, -102, 26, -132], [56, -86, 92, -108], [74, -54, 106, -68]],
    locks: [
      [-86, -40, -58, -66, -70, 38, -5],
      [-62, -74, -24, -88, -42, 10, -2],
      [-34, -88, 6, -92, -12, 18, 2],
      [-4, -92, 34, -88, 16, 10, -2],
      [28, -86, 62, -72, 46, 12, 3],
      [58, -66, 86, -40, 70, 38, 5],
    ],
    tuft: [[-10, -100], [-6, -124], [22, -148, 1], [12, -118], [6, -98]],
    halo: [0, -10, 74, 56, Math.PI * 1.12, Math.PI * 1.88, 7, 8],
    ears: [[-68, 22, -1], [68, 22, 1]],
  },
  q: {
    back: [[-78, -32], [-90, 12], [-80, 48], [-58, 42], [44, 18], [58, -12], [52, -40], [-10, -64]],
    cap: [[-88, 4], [-100, -38], [-74, -92], [-22, -106], [24, -102], [58, -78], [66, -44], [58, -8], [46, -28], [0, -54], [-58, -32]],
    spikes: [[-84, -44, -114, -58], [-62, -78, -88, -112], [-18, -102, -26, -132], [22, -98, 40, -120]],
    locks: [
      [-90, -38, -60, -66, -70, 44, -6],
      [-66, -74, -28, -88, -50, 12, -3],
      [-38, -88, 0, -94, -16, 18, 2],
      [-10, -94, 24, -88, 12, 20, 3],
      [16, -88, 48, -76, 36, 8, 4],
      [42, -74, 66, -48, 58, 10, 5],
    ],
    tuft: [[-20, -98], [-12, -126], [18, -146, 1], [6, -116], [-4, -96]],
    halo: [-10, -12, 72, 56, Math.PI * 1.12, Math.PI * 1.85, 7, 8],
    ears: [[-64, 22, -1]],
  },
  side: {
    back: [[-20, -62], [-66, -38], [-72, 10], [-50, 36], [-16, 34], [0, -40]],
    cap: [[-66, 18], [-78, -34], [-58, -84], [-14, -104], [32, -98], [66, -72], [78, -44], [64, -38], [28, -58], [-4, -40], [-14, 0], [-40, 32]],
    spikes: [[-68, -44, -104, -58], [-54, -76, -86, -110], [-14, -98, -20, -130], [24, -94, 46, -118]],
    locks: [[10, -94, 38, -86, 56, 6, 4], [30, -88, 56, -74, 78, 8, 6], [42, -78, 74, -58, 86, -2, 7]],
    tuft: [[6, -96], [18, -122], [44, -138, 1], [30, -112], [20, -92]],
    halo: [0, -12, 64, 54, Math.PI * 1.1, Math.PI * 1.82, 7, 7],
    ears: [[-6, 24, -1]],
  },
};

export function kaiHead(g, P, o = {}) {
  const view = o.view || 'q', V = KAI_VIEWS[view], Hh = KAI_HAIR[view];
  const E = { ...EXPR[o.expr || 'neutral'], ...(o.E || {}) };
  if (o.open != null) E.open = o.open;
  if (o.mouth) E.mouth = o.mouth;
  if (o.reflect) E.reflect = o.reflect;
  if (o.sweat != null) E.sweat = o.sweat;
  const mouthType = resolveMouth(E.mouth, o.mouthOpen);
  const lx = o.light?.[0] ?? -1, ly = o.light?.[1] ?? -.8;
  const SO = k => [lx * k, ly * k];
  const skin = P.kaiSkin, hair = P.kaiHair, coat = P.kaiCoat;
  const ph = o.ph || 0, wind = o.wind ?? .35;
  const hairSt = { f: hair.f, s: hair.s, h: hair.h, l: hair.l, lw: LH, rim: o.rim };

  // 1 Back hair silhouette + ear / coat collar + crooked red tie
  cel(g, Hh.back, { ...hairSt, f: hair.s, so: SO(10) });
  if (o.body !== false) {
    const dx = view === 'front' ? 0 : view === 'q' ? -14 : -34, dy = E.shoulders || 0;
    // Trench coat body
    cel(g, [[-198 + dx, 336], [-186 + dx, 204 + dy], [-142 + dx, 156 + dy], [-62 + dx, 136 + dy * .5], [52 + dx, 136 + dy * .5], [128 + dx, 156 + dy], [174 + dx, 204 + dy], [184 + dx, 336]], {
      f: coat.f, s: coat.s, so: [-32, -10], h: coat.h, ho: [10, 8], l: coat.l, lw: LW * 1.15, rim: o.rim,
    });
    // White shirt V-neck + crooked crimson tie
    cel(g, poly([[-42 + dx, 136 + dy * .5], [38 + dx, 136 + dy * .5], [10 + dx, 250 + dy * .4], [-22 + dx, 250 + dy * .4]]), {
      f: P.kaiShirt.f, s: P.kaiShirt.s, so: [-6, 0], l: P.kaiShirt.l, lw: LW,
    });
    cel(g, poly([[-8 + dx, 146 + dy * .5], [14 + dx, 146 + dy * .5], [20 + dx, 174 + dy * .4], [-10 + dx, 174 + dy * .4]]), { f: P.kaiTie.f, s: P.kaiTie.s, so: [-3, -3], l: P.kaiTie.l, lw: LW * .9 });
    cel(g, poly([[-6 + dx, 174 + dy * .4], [14 + dx, 174 + dy * .4], [26 + dx, 292], [8 + dx, 312], [-14 + dx, 290]]), { f: P.kaiTie.f, s: P.kaiTie.s, so: [-5, -5], l: P.kaiTie.l, lw: LW });
    // High turned-up trench collar lapels
    cel(g, poly([[-76 + dx, 142 + dy * .5], [-44 + dx, 114 + dy * .4], [-14 + dx, 156 + dy * .4], [-58 + dx, 198 + dy * .4]]), { f: coat.f, s: coat.s, so: [-6, -4], l: coat.l, lw: LW });
    cel(g, poly([[72 + dx, 142 + dy * .5], [40 + dx, 114 + dy * .4], [12 + dx, 156 + dy * .4], [54 + dx, 198 + dy * .4]]), { f: coat.f, s: coat.s, so: [-6, -4], l: coat.l, lw: LW });
  }
  if (o.neck !== false) cel(g, poly(V.neck.map(([x, y]) => [x, Math.min(y, o.neckEnd ?? 999)])), { f: skin.f, s: skin.s, l: skin.l, lw: LS, sh: [V.chinShadow] });

  // 2 Face & ears & cast hair shadows
  for (const [ex, ey, es] of Hh.ears) ear(g, skin, ex, ey, es);
  cel(g, V.face, {
    f: skin.f, s: skin.s, l: skin.l, lw: LS, h: skin.h, sh: o.light ? [] : [V.farShade], so: o.light ? SO(12) : null,
    rim: o.skinRim ? { c: o.skinRim, d: [-lx * 2.5, -ly * 2] } : null,
    clipFn: gg => {
      gg.fillStyle = mix(skin.f, skin.s, .72);
      for (const L of Hh.locks) {
        const [x0, y0, x1, y1, tx, ty, b] = L;
        gg.fill(path(lock(x0 - 4, y0 + 8, x1 + 6, y1 + 8, tx + 3, ty + 10, b)));
      }
      gg.fillRect(-120, -120, 240, view === 'side' ? 56 : 60);
    },
  });

  // 3 Features (nose, lip-synced mouth, determined cyan eyes)
  V.nose(skin)(g);
  if (V.mouth) mouth(g, skin, P.mouth, V.mouth.x, V.mouth.y, V.mouth.w, mouthType, V.mouth.fs);
  else {
    if (mouthType === 'closed' || mouthType === 'set') line(g, [[69, 70], [77, 70]], skin.l, LS * 1.05);
    else {
      const hM = mouthType === 'jawdrop' ? 86 : 77;
      const MP = path([[69, 68, 1], [79, 67], [77, hM], [70, hM - 4]], true);
      g.fillStyle = '#4e1624'; g.fill(MP); g.strokeStyle = skin.l; g.lineWidth = LS * LWK.k; g.stroke(MP);
    }
  }
  for (const ey of V.eyes) {
    if (ey.side) eyeSide(g, skin, P.kaiEye, P.white_eye, P.lash, ey.x, ey.y, ey.w, ey.h, E);
    else eye(g, skin, P.kaiEye, P.white_eye, P.lash, ey.x, ey.y, ey.w, ey.h, ey.dir, ey.fs, E, { lashes: false });
  }

  // 4 Spiky hair cap + flying spikes + amber signature cowlick tuft
  for (const [bx, by, tx, ty] of Hh.spikes) {
    const sw = Math.sin(ph * TAU + bx) * 4 * wind;
    cel(g, [[bx - 12, by], [tx + sw, ty, 1], [bx + 14, by + 6]], hairSt);
  }
  cel(g, Hh.cap, { ...hairSt, so: SO(10) });
  const lf = Math.sin(ph * TAU) * 2.5 * wind;
  g.save(); g.fillStyle = hair.s;
  for (const L of Hh.locks) { const [x0, y0, x1, y1, tx, ty, b] = L; g.fill(path(lock(x0 - 8, y0, x1 + 8, y1, tx, ty + 3 + lf, b))); }
  g.restore();
  for (const L of Hh.locks) {
    const [x0, y0, x1, y1, tx, ty, b] = L;
    cel(g, lock(x0, y0, x1, y1, tx, ty + lf, b), { ...hairSt, so: SO(6), l: mix(hair.l, hair.s, .4), lw: LH * .65 });
  }
  // Signature sweeping cowlick highlight lock + 80s hair sheen halo!
  cel(g, Hh.tuft, { f: P.kaiTuft.f, s: P.kaiTuft.s, so: SO(5), h: P.kaiTuft.h, ho: [3, 3], l: P.kaiTuft.l, lw: LH * .8 });
  const hz = Hh.halo;
  g.save();
  const HC = new Path2D(); HC.addPath(path(Hh.cap));
  for (const L of Hh.locks) { const [x0, y0, x1, y1, tx, ty, b] = L; HC.addPath(path(lock(x0, y0, x1, y1, tx, ty + lf, b))); }
  g.clip(HC);
  hairHalo(g, hair, hz[0], hz[1], hz[2], hz[3], hz[4], hz[5], hz[6], hz[7]);
  g.restore();
  // Thicker expressive male brows over fringe
  for (const b of V.brows) brow(g, P.lash, b[0], b[1], b[2], b[3], E.brow || [0, 0, 2], 2.3);
  if (E.sweat) drawSweat(g, V.sweatPos[0], V.sweatPos[1]);
}

// ======================= CHARACTER 2: REN (Cool Senior Courier) =======================
// Sleek asymmetrical plum-black bob, fluttering crimson scarf, amber cyber-visor shades + emerald eyes
const REN_VIEWS = {
  front: {
    face: [[-60, -40], [-61, 4], [-57, 36], [-49, 64], [-36, 88], [-19, 105], [0, 113], [19, 105], [36, 88], [49, 64], [57, 36], [61, 4], [60, -40], [32, -62], [-32, -62]],
    neck: [[-22, 78], [22, 78], [24, 140], [-24, 140]],
    chinShadow: [[-36, 74], [36, 74], [36, 92], [19, 105], [0, 113], [-19, 105], [-36, 92]],
    farShade: [[90, 24], [90, 118], [20, 106], [38, 88], [48, 66], [54, 44], [58, 24]],
    eyes: [{ x: -34, y: 21, w: 38, h: 32, dir: -1, fs: 1 }, { x: 34, y: 21, w: 38, h: 32, dir: 1, fs: 1 }],
    brows: [[-15, -7, -52, -5], [15, -7, 52, -5]],
    nose: s => g => { g.fillStyle = s.s; g.beginPath(); g.moveTo(2, 40); g.lineTo(5, 52); g.lineTo(0, 54); g.closePath(); g.fill(); line(g, [[-2, 54], [3, 54.5]], s.l, LS); },
    mouth: { x: 0, y: 74, w: 23, fs: 1 },
    visor: [[-66, 2], [-8, 0], [0, 8], [8, 0], [66, 2], [60, 32], [20, 36], [4, 20], [-4, 20], [-20, 36], [-60, 32]],
  },
  q: {
    face: [[-58, -42], [-61, -2], [-59, 32], [-53, 60], [-39, 86], [-19, 104], [4, 113], [22, 107], [35, 92], [43, 76], [45, 62], [50, 44], [52, 28], [47, 15], [50, 0], [50, -38], [16, -62], [-34, -62]],
    neck: [[-30, 68], [12, 92], [14, 140], [-34, 140]],
    chinShadow: [[-42, 64], [18, 64], [18, 96], [4, 113], [-19, 104], [-42, 86]],
    farShade: [[90, 28], [90, 120], [16, 110], [32, 94], [39, 78], [43, 64], [46, 52], [49, 40], [52, 28]],
    eyes: [{ x: -18, y: 21, w: 40, h: 34, dir: -1, fs: 1 }, { x: 33, y: 19, w: 24, h: 31, dir: 1, fs: .6 }],
    brows: [[0, -6, -40, -3], [22, -7, 46, -2]],
    nose: s => g => { g.fillStyle = s.s; g.beginPath(); g.moveTo(40, 42); g.lineTo(44, 51); g.lineTo(38, 54.5); g.lineTo(38, 49); g.closePath(); g.fill(); line(g, [[37, 55], [43, 52.5]], s.l, LS); },
    mouth: { x: 22, y: 74, w: 21, fs: .7 },
    visor: [[-48, 4], [-2, 2], [20, 8], [26, 2], [52, 3], [49, 29], [25, 33], [18, 21], [12, 21], [-4, 37], [-46, 33]],
  },
  side: {
    face: [[58, -48], [69, -22], [72, -2], [67, 14], [72, 30], [80, 47, 1], [74, 52], [75, 59], [77, 64], [72, 69], [75, 74], [69, 84], [72, 97, 1], [59, 110], [28, 106], [4, 88], [-8, 58], [-10, 18], [16, -50]],
    neck: [[-10, 62], [15, 100], [12, 130], [-32, 130]],
    chinShadow: [[-18, 60], [48, 60], [59, 110], [28, 106], [4, 88]],
    farShade: [[-40, -60], [8, -60], [2, 0], [-4, 40], [0, 70], [-40, 90]],
    eyes: [{ x: 56, y: 21, w: 25, h: 33, side: true }],
    brows: [[48, -6, 68, -4]],
    nose: s => g => { line(g, [[70, 49], [74, 50]], s.l, LS); },
    mouth: null,
    visor: [[28, 5], [76, 3], [73, 29], [28, 32]],
  },
};

const REN_HAIR = {
  front: {
    back: [[-74, -22], [-78, 54], [-64, 118], [-32, 108], [32, 108], [64, 118], [78, 54], [74, -22], [0, -64]],
    cap: [[-76, 8], [-82, -40], [-62, -84], [-18, -100], [22, -100], [64, -82], [82, -38], [74, 8], [56, -28], [-10, -48], [-62, -22]],
    // Asymmetrical razor sweep fringe
    locks: [[-72, -60, -28, -86, -56, 36, -10], [-44, -84, 6, -90, -24, 14, -12], [-8, -90, 36, -86, 4, 8, -10], [24, -84, 66, -68, 42, 4, -4], [48, -68, 76, -34, 64, 86, 8]],
    side: [[-74, -34, -52, -48, -64, 128, -8], [52, -48, 72, -30, 68, 96, 6]],
  },
  q: {
    back: [[-72, -28], [-88, 34], [-82, 110], [-46, 124], [-10, 96], [38, 66], [54, 18], [52, -20], [-10, -62]],
    cap: [[-80, 6], [-86, -44], [-62, -86], [-18, -102], [24, -98], [54, -76], [62, -42], [54, -8], [42, -30], [-6, -50], [-56, -24]],
    locks: [[-76, -56, -36, -86, -64, 38, -12], [-48, -86, -4, -92, -30, 14, -14], [-14, -92, 24, -88, 2, 10, -10], [16, -86, 52, -70, 38, 6, -4], [40, -70, 64, -40, 56, 68, 8]],
    side: [[-76, -40, -52, -54, -72, 134, -10], [46, -40, 58, -26, 54, 78, 6]],
  },
  side: {
    back: [[-20, -60], [-60, -34], [-68, 36], [-48, 108], [-12, 92], [-10, 20], [0, -40]],
    cap: [[-62, 18], [-72, -32], [-52, -78], [-14, -98], [30, -94], [60, -72], [72, -44], [58, -36], [28, -56], [-4, -38], [-12, 0], [-36, 28]],
    locks: [[8, -94, 36, -84, 50, 10, -6], [28, -86, 54, -70, 66, 4, -4], [42, -74, 68, -48, 76, 0, -2]],
    side: [[-6, -56, 18, -44, 6, 118, -6]],
  },
};

export function renHead(g, P, o = {}) {
  const view = o.view || 'q', V = REN_VIEWS[view], Hh = REN_HAIR[view];
  const E = { ...EXPR[o.expr || 'neutral'], ...(o.E || {}) };
  if (o.open != null) E.open = o.open;
  if (o.mouth) E.mouth = o.mouth;
  if (o.reflect) E.reflect = o.reflect;
  const mouthType = resolveMouth(E.mouth, o.mouthOpen);
  const lx = o.light?.[0] ?? -1, ly = o.light?.[1] ?? -.8;
  const SO = k => [lx * k, ly * k];
  const skin = P.renSkin, hair = P.renHair, scarf = P.renScarf;
  const ph = o.ph || 0, wind = o.wind ?? .4;
  const hairSt = { f: hair.f, s: hair.s, h: hair.h, l: hair.l, lw: LH, rim: o.rim };

  // 1 Back bob + flowing crimson scarf tail behind shoulders
  cel(g, Hh.back, { ...hairSt, f: hair.s, so: SO(10) });
  if (o.body !== false) {
    const dx = view === 'front' ? 0 : view === 'q' ? -14 : -32, dy = E.shoulders || 0;
    const scSp = flutter(-30 + dx, 134 + dy, Math.PI - .12, 230, 12, 16 * wind + 4, 1.1, ph * TAU, 16);
    cel(g, ribbon(scSp, u => 52 * (1 - u * .45)), { f: scarf.s, s: mix(scarf.s, '#000', .25), so: SO(6), l: scarf.l, lw: LW, rim: o.rim });
    cel(g, [[-176 + dx, 336], [-164 + dx, 206 + dy], [-126 + dx, 158 + dy], [-52 + dx, 138 + dy * .5], [46 + dx, 138 + dy * .5], [116 + dx, 156 + dy], [154 + dx, 206 + dy], [164 + dx, 336]], {
      f: P.renCoat.f, s: P.renCoat.s, so: [-26, -10], h: P.renCoat.h, ho: [8, 6], l: P.renCoat.l, lw: LW * 1.1, rim: o.rim,
    });
  }
  if (o.neck !== false) cel(g, poly(V.neck.map(([x, y]) => [x, Math.min(y, o.neckEnd ?? 999)])), { f: skin.f, s: skin.s, l: skin.l, lw: LS, sh: [V.chinShadow] });

  // 2 High collar crimson scarf wrap
  if (o.body !== false) {
    const dx = view === 'front' ? 0 : view === 'q' ? -14 : -32, dy = E.shoulders || 0;
    cel(g, [[-52 + dx, 108 + dy], [-10 + dx, 102 + dy], [42 + dx, 106 + dy], [54 + dx, 136 + dy], [12 + dx, 150 + dy], [-46 + dx, 142 + dy]], {
      f: scarf.f, s: scarf.s, so: [-6, -10], h: scarf.h, ho: [2, 4], l: scarf.l, lw: LW * 1.1,
    });
    line(g, [[-34 + dx, 122 + dy], [32 + dx, 124 + dy]], scarf.l, LW * .7);
  }

  // 3 Face
  cel(g, V.face, {
    f: skin.f, s: skin.s, l: skin.l, lw: LS, h: skin.h, sh: o.light ? [] : [V.farShade], so: o.light ? SO(12) : null,
    rim: o.skinRim ? { c: o.skinRim, d: [-lx * 2.5, -ly * 2] } : null,
    clipFn: gg => {
      gg.fillStyle = mix(skin.f, skin.s, .7);
      for (const L of Hh.locks) { const [x0, y0, x1, y1, tx, ty, b] = L; gg.fill(path(lock(x0 - 4, y0 + 8, x1 + 6, y1 + 8, tx + 3, ty + 8, b))); }
      gg.fillRect(-120, -120, 240, 56);
    },
  });

  // 4 Features
  V.nose(skin)(g);
  if (V.mouth) mouth(g, skin, P.mouth, V.mouth.x, V.mouth.y, V.mouth.w, mouthType, V.mouth.fs);
  else line(g, [[67, 68], [75, 68]], skin.l, LS * 1.05);
  for (const ey of V.eyes) {
    if (ey.side) eyeSide(g, skin, P.renEye, P.white_eye, P.lash, ey.x, ey.y, ey.w, ey.h, E);
    else eye(g, skin, P.renEye, P.white_eye, P.lash, ey.x, ey.y, ey.w, ey.h, ey.dir, ey.fs, E, { lashes: true });
  }

  // 5 Cyber-visor shades (can sit over eyes, tilt slightly on bridge, or push to forehead)
  const visorMode = o.visor ?? 'on';
  if (visorMode !== 'off') {
    g.save();
    if (visorMode === 'tilted') g.translate(0, 12);
    else if (visorMode === 'up') g.translate(-4, -36);
    const vp = poly(V.visor);
    cel(g, vp, {
      f: rgba(P.renVisor.f, visorMode === 'glint' ? .92 : .72),
      s: rgba(P.renVisor.s, .78),
      so: [-6, -12],
      l: P.renVisor.l,
      lw: LP,
      clipFn: gg => {
        // Sharp diagonal 80s specular slash across lens!
        const sw = visorMode === 'glint' ? ((ph * 90) % 140) - 40 : -10;
        gg.fillStyle = rgba('#ffffff', visorMode === 'glint' ? .9 : .65);
        gg.fill(poly([[-40 + sw, -10], [-14 + sw, -10], [-44 + sw, 46], [-70 + sw, 46]]));
        gg.fillStyle = rgba('#ffffff', .4);
        gg.fill(poly([[4 + sw, -10], [14 + sw, -10], [-16 + sw, 46], [-26 + sw, 46]]));
      },
    });
    g.restore();
  }

  // 6 Hair cap & side locks + jagged magenta hair highlight
  cel(g, Hh.cap, { ...hairSt, so: SO(10) });
  for (const L of Hh.side) {
    const [x0, y0, x1, y1, tx, ty, b] = L;
    const sw = Math.sin(ph * TAU) * 4 * wind;
    cel(g, lock(x0, y0, x1, y1, tx - 8 * wind + sw, ty, b), { ...hairSt, so: SO(6) });
  }
  const lf = Math.sin(ph * TAU) * 2 * wind;
  for (const L of Hh.locks) {
    const [x0, y0, x1, y1, tx, ty, b] = L;
    cel(g, lock(x0, y0, x1, y1, tx, ty + lf, b), { ...hairSt, so: SO(5), l: mix(hair.l, hair.s, .45), lw: LH * .6 });
  }
  g.save();
  const RHC = new Path2D(); RHC.addPath(path(Hh.cap));
  for (const L of Hh.locks) { const [x0, y0, x1, y1, tx, ty, b] = L; RHC.addPath(path(lock(x0, y0, x1, y1, tx, ty + lf, b))); }
  g.clip(RHC);
  hairHalo(g, hair, view === 'q' ? -10 : 0, -14, view === 'side' ? 60 : 68, 52, Math.PI * 1.12, Math.PI * 1.85, 6.5, 7);
  g.restore();
  for (const b of V.brows) brow(g, P.lash, b[0], b[1], b[2], b[3], E.brow || [0, 0, 2], 1.5);
}

// ======================= CHARACTER 3: CLERK-BOT 88 & PROPS =======================
export function clerkBot(g, e, P, o = {}) {
  const mode = o.mode || 'idle', speak = o.mouthOpen || 0, led = mode === 'declined' ? '#ff384e' : mode === 'brew' ? '#7ee787' : '#ffb833';
  // Retro 1988 beige-metallic chassis box
  cel(g, poly([[-125, -110], [125, -110], [134, 140], [-134, 140]]), { f: P.botCase.f, s: P.botCase.s, so: [-18, -14], h: P.botCase.h, ho: [6, 6], l: P.botCase.l, lw: 3 });
  // Antenna stub & top visor overhang
  line(g, [[85, -110], [92, -162]], P.botTrim.l, 5);
  cel(g, poly([[-134, -110], [134, -110], [125, -88], [-125, -88]]), { f: P.botTrim.f, s: P.botTrim.s, l: P.botTrim.l, lw: 2.5 });
  // Amber/red LED CRT faceplate
  cel(g, poly([[-96, -68], [96, -68], [96, 36], [-96, 36]]), { f: '#171110', s: '#080506', l: '#0a080c', lw: 3 });
  // LED Face Expression + Audio Visualizer Bar
  const drawFace = (ctx, col, alpha = 1) => {
    ctx.save(); ctx.strokeStyle = rgba(col, alpha); ctx.fillStyle = rgba(col, alpha);
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    if (mode === 'declined') {
      // Deadpan >_< / X_X LED eyes + DECLINED text
      ctx.beginPath();
      ctx.moveTo(-62, -40); ctx.lineTo(-36, -16); ctx.moveTo(-36, -40); ctx.lineTo(-62, -16);
      ctx.moveTo(36, -40); ctx.lineTo(62, -16); ctx.moveTo(62, -40); ctx.lineTo(36, -16);
      ctx.stroke();
      ctx.font = '700 22px "Barlow SC"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('CARD DECLINED', 0, 14);
    } else if (mode === 'brew') {
      ctx.beginPath(); ctx.arc(-44, -26, 12, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(44, -26, 12, Math.PI, 0); ctx.stroke();
      ctx.font = '700 20px "Barlow SC"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('COIN OK · HOT!', 0, 14);
    } else {
      ctx.fillRect(-58, -38, 22, 16); ctx.fillRect(36, -38, 22, 16);
      const barW = 14 + speak * 68;
      ctx.fillRect(-barW / 2, 6, barW, 10 + speak * 8);
    }
    ctx.restore();
  };
  drawFace(g, led, 1);
  if (e) {
    // Copy exact current transform of g? Caller passes e at same transform or draws halo directly;
    // Better: caller positions both g and e! Let's render dot glow on e only if transformed or keep simple!
    drawFace(e, led, .85);
  }
  // Speaker grille slats
  for (let i = 0; i < 4; i++) line(g, [[-76, 62 + i * 14], [76, 62 + i * 14]], P.botTrim.l, 4);
  // Coin slot glow
  cel(g, poly([[72, 62], [110, 62], [110, 118], [72, 118]]), { f: P.botTrim.s, l: P.botTrim.l, lw: 2 });
  g.fillStyle = '#09090d'; g.fillRect(88, 74, 6, 32);
}

export function ramenCup(g, e, P, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  cel(g, [[-44, -48], [44, -48], [34, 52], [-34, 52]], { f: P.cup.f, s: P.cup.s, so: [-10, 0], h: P.cup.h, l: P.cup.l, lw: 2.5 });
  cel(g, poly([[-42, -16], [42, -16], [39, 18], [-39, 18]]), { f: P.cupBand.f, s: P.cupBand.s, so: [-8, 0], l: P.cupBand.l, lw: 1.8 });
  cel(g, poly([[-48, -56], [48, -56], [46, -46], [-46, -46]]), { f: '#ffd166', s: '#c78c28', l: '#4d2b0a', lw: 2 });
  g.fillStyle = '#fff5d6'; g.font = '700 18px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('HOT CUP', 0, 1);
  if (e) {
    e.save(); e.translate(x, y); e.scale(s, s);
    e.fillStyle = rgba('#ffb84d', .28); e.beginPath(); e.ellipse(0, 0, 64, 72, 0, 0, TAU); e.fill();
    e.restore();
  }
  g.restore();
}

export function platinumCard(g, e, P, x, y, ang = -.2, s = 1, colGlow = '#64f0ff') {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  cel(g, poly([[-58, -36], [58, -36], [58, 36], [-58, 36]]), { f: P.card.f, s: P.card.s, so: [-12, -10], h: '#ffffff', ho: [6, 6], l: P.card.l, lw: 2.5 });
  cel(g, poly([[-42, -12], [-22, -12], [-22, 6], [-42, 6]]), { f: '#ffd166', s: '#b8821e', l: '#4a3008', lw: 1.5 });
  line(g, [[-42, 20], [36, 20]], P.card.l, 3);
  g.restore();
  if (e) {
    e.save(); e.translate(x, y); e.rotate(ang); e.scale(s, s);
    e.strokeStyle = rgba(colGlow, .95); e.lineWidth = 8; e.strokeRect(-58, -36, 116, 72);
    e.fillStyle = rgba(colGlow, .25); e.fillRect(-66, -44, 132, 88);
    e.restore();
  }
}
