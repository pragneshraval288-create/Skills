// Midnight Cel EP01 — Pre-Painted Neon Alley Rain Plates & Kiosk Booth Props
import { canvas, cel, poly, line, airbrush, vgrad, rng, rgba, mix, TAU } from './kit/cel.js';
import { clerkBot, ramenCup } from './kit/cast_rigs.js';

export function buildAlleyPlates(wScreen = 2400, hScreen = 1080) {
  // 1. Night Rain Alley Plate + matching emissive glow canvas
  const [nC, g] = canvas(wScreen, hScreen);
  const [nE, e] = canvas(wScreen, hScreen);
  const R = rng(8801);

  // Indigo-violet dusk sky gradient (no black void)
  vgrad(g, 0, 0, wScreen, hScreen * 0.72, [
    [0.0, '#090e22'], [0.45, '#121a3a'], [0.85, '#1e244c'], [1.0, '#2a2248'],
  ]);
  airbrush(g, wScreen * 0.5, hScreen * 0.55, 780, 260, '#5a3a82', 0.22, 0.9);
  airbrush(e, wScreen * 0.5, hScreen * 0.55, 680, 220, '#ff4d88', 0.14, 0.9);

  // Far high-rise skyline silhouettes + lit office windows
  const bCols = ['#0e142c', '#131b38', '#182042'];
  for (let i = 0; i < 24; i++) {
    const bx = i * (wScreen / 22) - 40, bw = 80 + R() * 110, bh = 220 + R() * 340, by = hScreen * 0.68 - bh;
    g.fillStyle = bCols[i % 3];
    g.fillRect(bx, by, bw, bh + 40);
    // Tiny lit windows
    for (let wy = by + 18; wy < hScreen * 0.65; wy += 24) {
      for (let wx = bx + 12; wx < bx + bw - 16; wx += 20) {
        if (R() > 0.74) {
          const wcol = R() > 0.5 ? '#7fe8ff' : '#ffd178';
          g.fillStyle = rgba(wcol, 0.5 + R() * 0.4);
          g.fillRect(wx, wy, 9, 12);
          if (R() > 0.6) {
            e.fillStyle = rgba(wcol, 0.35);
            e.fillRect(wx - 2, wy - 2, 13, 16);
          }
        }
      }
    }
  }

  // Left & Right Framing Back-Alley Brick Walls / Steel Shutters / AC Units
  g.fillStyle = '#15192e'; g.fillRect(0, 0, 320, hScreen * 0.76);
  g.fillStyle = '#14172b'; g.fillRect(wScreen - 340, 0, 340, hScreen * 0.76);
  for (let y = 60; y < hScreen * 0.7; y += 26) {
    g.strokeStyle = '#252a48'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(315, y); g.moveTo(wScreen - 335, y); g.lineTo(wScreen, y); g.stroke();
  }
  // Vertical neon shop blades ("NOODLE 24H", "SECTOR 09")
  const sign = (x, y, w, h, label, col) => {
    g.fillStyle = '#0c101d'; g.fillRect(x, y, w, h);
    g.strokeStyle = col; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, w - 4, h - 4);
    e.strokeStyle = col; e.lineWidth = 7; e.strokeRect(x + 2, y + 2, w - 4, h - 4);
    g.fillStyle = mix(col, '#ffffff', 0.45);
    g.font = '700 22px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, x + w / 2, y + h / 2);
    e.fillStyle = rgba(col, 0.75);
    e.font = '700 22px "Barlow SC"'; e.textAlign = 'center'; e.textBaseline = 'middle';
    e.fillText(label, x + w / 2, y + h / 2);
  };
  sign(76, 150, 180, 48, 'SECTOR 09', '#64f0ff');
  sign(wScreen - 275, 190, 200, 48, 'OPEN LATE', '#ff5488');

  // Wet asphalt alley street + crisp neon puddle reflections
  vgrad(g, 0, hScreen * 0.68, wScreen, hScreen * 0.34, [
    [0.0, '#181e3b'], [0.35, '#11162c'], [1.0, '#0c0f1e'],
  ]);
  // Horizontal wet mirror streaks
  for (let i = 0; i < 65; i++) {
    const rx = R() * wScreen, ry = hScreen * 0.70 + R() * (hScreen * 0.28);
    const rw = 60 + R() * 210, rh = 3 + R() * 8;
    const col = i % 3 === 0 ? '#64f0ff' : (i % 3 === 1 ? '#ff5488' : '#ffb84d');
    g.fillStyle = rgba(col, 0.14 + R() * 0.16);
    g.beginPath(); g.ellipse(rx, ry, rw, rh, 0, 0, TAU); g.fill();
    e.fillStyle = rgba(col, 0.22);
    e.beginPath(); e.ellipse(rx, ry, rw * 0.85, rh * 0.8, 0, 0, TAU); e.fill();
  }

  // Soft camera-lens depth-of-field smear helper so sharp cel characters pop cleanly off city plates!
  const smearPlate = (srcC, rx = 10, nPasses = 5) => {
    const [outC, og] = canvas(srcC.width, srcC.height);
    og.globalAlpha = 1 / nPasses;
    for (let i = 0; i < nPasses; i++) {
      const ang = (i / nPasses) * TAU;
      og.drawImage(srcC, Math.cos(ang) * rx, Math.sin(ang) * (rx * 0.45));
    }
    og.globalAlpha = 0.25;
    og.drawImage(srcC, 0, 0);
    og.globalAlpha = 1;
    return outC;
  };

  // 2. Warm Amber Truce Alley Variant (soft golden lantern bounce)
  const [wC, wg] = canvas(wScreen, hScreen);
  const [wE, we] = canvas(wScreen, hScreen);
  wg.drawImage(nC, 0, 0);
  we.drawImage(nE, 0, 0);
  airbrush(wg, wScreen * 0.5, hScreen * 0.58, 900, 440, '#ffae42', 0.28, 0.85);
  airbrush(we, wScreen * 0.5, hScreen * 0.58, 720, 340, '#ffae42', 0.25, 0.85);

  return {
    night: { c: smearPlate(nC, 7, 5), e: smearPlate(nE, 10, 5) },
    warm:  { c: smearPlate(wC, 7, 5), e: smearPlate(wE, 10, 5) },
  };
}

export function drawVendingBooth(g, e, P, cx, cy, scale = 1, opts = {}) {
  const mode = opts.mode || 'idle';
  const botMode = mode === 'declined' ? 'declined' : (mode === 'brew' ? 'brew' : 'idle');
  const cupPresent = opts.cupPresent !== false;
  const mouthOpen = opts.mouthOpen || 0;

  g.save(); g.translate(cx, cy); g.scale(scale, scale);
  if (e) { e.save(); e.translate(cx, cy); e.scale(scale, scale); }

  // Booth outer kiosk cabinet (steel blue-grey retro 80s machine)
  cel(g, poly([[-260, -290], [260, -290], [272, 260], [-272, 260]]), {
    f: P.botTrim.f, s: P.botTrim.s, so: [-22, -16], h: P.botTrim.h, l: P.botTrim.l, lw: 3,
  });
  // Top glowing marquee sign: "24H HOT CUP"
  const marqCol = mode === 'declined' ? '#ff425e' : (mode === 'brew' ? '#ffd166' : '#64f0ff');
  cel(g, poly([[-238, -270], [238, -270], [238, -196], [-238, -196]]), {
    f: '#12101c', s: '#08060d', l: marqCol, lw: 3.5,
  });
  g.fillStyle = mix(marqCol, '#ffffff', 0.45);
  g.font = 'italic 800 40px Kanit'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('24H HOT CUP', 0, -232);
  if (e) {
    e.strokeStyle = rgba(marqCol, 0.9); e.lineWidth = 6; e.strokeRect(-238, -270, 476, 74);
    e.fillStyle = rgba(marqCol, 0.72);
    e.font = 'italic 800 40px Kanit'; e.textAlign = 'center'; e.textBaseline = 'middle';
    e.fillText('24H HOT CUP', 0, -232);
  }

  // Clerk-Bot 88 head unit embedded right inside upper-center kiosk!
  g.save(); g.translate(0, -70); g.scale(0.84, 0.84);
  if (e) { e.save(); e.translate(0, -70); e.scale(0.84, 0.84); }
  clerkBot(g, e, P, { mode: botMode, mouthOpen });
  if (e) e.restore();
  g.restore();

  // Bottom Illuminated Noodle Chamber (where the ONE remaining hot cup glows!)
  cel(g, poly([[-178, 76], [178, 76], [178, 224], [-178, 224]]), {
    f: '#1f1916', s: '#0f0c0b', l: '#3c302a', lw: 3,
  });
  // Warm interior chamber light + optional LAST CUP
  airbrush(g, 0, 150, 155, 70, '#ffae42', 0.42, 0.85);
  if (e) airbrush(e, 0, 150, 165, 80, '#ffae42', 0.55, 0.85);
  if (cupPresent) {
    ramenCup(g, e, P, 0, 162, 1.05);
  }
  // Frosted glass diagonal specular streak
  g.fillStyle = rgba('#ffffff', 0.16);
  g.fill(poly([[-140, 80], [-82, 80], [-145, 220], [-174, 220]]));
  g.strokeStyle = rgba('#9ad8ff', 0.45); g.lineWidth = 2; g.strokeRect(-176, 78, 352, 144);

  if (e) e.restore();
  g.restore();
}
