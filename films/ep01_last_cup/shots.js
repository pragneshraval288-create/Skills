// Midnight Cel EP01 — Shots S01–S08 Choreography (Supports both 16:9 1920x1080 & reusable 9:16 helpers)
import { cel, poly, line, rgba, mix, TAU, LWK } from './kit/cel.js';
import { clamp, lerp, seg, ss, eo, env } from '/core/lib.js';
import { PAL } from './kit/pal_midnight.js';
import { kaiHead, renHead, ramenCup, platinumCard, clerkBot } from './kit/cast_rigs.js';
import { rain, splashes, steamCurls, speedLines, flare, sparks } from './kit/fx.js';
import { drawVendingBooth } from './bg_alley.js';
import { T, q12, q8, activeVoice, lipLevel, CREDITS } from './story.js';

function flashOverlay(g, t, at, dur = 0.28, col = '#ffffff', maxA = 0.75) {
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return;
  g.fillStyle = rgba(col, (1 - u) * maxA);
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
}

function blinkVal(t, seed = 0) {
  const cycle = (t + seed * 1.7) % 3.4;
  return (cycle > 3.18 && cycle < 3.34) ? 0 : 1;
}

function drawChromeTitle(g, e, t, W, H) {
  if (t < T.title0 || t >= T.title1) return [];
  const a = env(t, T.title0, T.title1, 0.25, 0.25);
  const pulse = t >= T.thunder ? Math.max(0, 1 - (t - T.thunder) * 2.2) : 0;
  const cx = W / 2, ty = H * 0.22;

  g.save(); g.globalAlpha = a;
  const badgeW = 360, badgeH = 44;
  g.fillStyle = rgba('#0b1024', 0.88);
  g.beginPath(); g.roundRect(cx - badgeW / 2, ty - 110, badgeW, badgeH, 8); g.fill();
  g.strokeStyle = '#64f0ff'; g.lineWidth = 3; g.stroke();
  g.font = '400 22px "Dela Gothic One"'; g.fillStyle = '#78ecff';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('MIDNIGHT CEL · EP 01', cx, ty - 88);

  const grad = g.createLinearGradient(0, ty - 48, 0, ty + 48);
  grad.addColorStop(0.00, '#96f6ff');
  grad.addColorStop(0.42, '#ffffff');
  grad.addColorStop(0.50, '#2a1848');
  grad.addColorStop(0.64, '#ff5490');
  grad.addColorStop(1.00, '#ffd166');

  g.font = 'italic 800 92px Kanit';
  g.strokeStyle = '#120820'; g.lineWidth = 14; g.lineJoin = 'round';
  g.strokeText('LAST CUP AT 02:58', cx, ty);
  g.fillStyle = grad;
  g.fillText('LAST CUP AT 02:58', cx, ty);
  g.restore();

  if (e) {
    e.save(); e.globalAlpha = a * (0.55 + pulse * 0.45);
    e.font = 'italic 800 92px Kanit'; e.textAlign = 'center'; e.textBaseline = 'middle';
    e.fillStyle = rgba('#ff66aa', 0.55 + pulse * 0.4);
    e.fillText('LAST CUP AT 02:58', cx, ty);
    e.restore();
  }
  return [
    { id: 'ep_tag', text: 'MIDNIGHT CEL · EP 01', x0: cx - 180, y0: ty - 112, x1: cx + 180, y1: ty - 64 },
    { id: 'title_main', text: 'LAST CUP AT 02:58', x0: cx - 470, y0: ty - 50, x1: cx + 470, y1: ty + 50 },
  ];
}

export function buildShotRenderers() {
  return {
    // ── S01: Tight Insert -> Tilt Down onto Glowing Cup (0.00..3.87s) ──
    s01_insert({ t, u, g, e, A }) {
      const W = g.canvas.width, H = g.canvas.height;
      const panY = lerp(220, -40, eo(seg(t, 0.35, 3.6)));
      g.drawImage(A.alley.night.c, -240, -60 + panY * 0.25);
      e.drawImage(A.alley.night.e, -240, -60 + panY * 0.25);

      const scale = lerp(2.15, 1.85, ss(u));
      drawVendingBooth(g, e, PAL.night, W / 2, H * 0.52 + panY, scale, { mode: 'idle', cupPresent: true });
      steamCurls(g, e, W / 2, H * 0.52 + panY + 135 * scale, t, 1.5);

      const d24 = Math.floor(t * 12);
      rain(g, e, d24, { n: 210, ang: 0.22, a: 0.36 });
      return { bloom: 0.85, halo: 0.24 };
    },

    // ── S02: Wide Alley Reveal + Chrome Title (3.87..8.71s) ──
    s02_reveal({ t, u, g, e, A }) {
      const W = g.canvas.width, H = g.canvas.height;
      const zoom = lerp(1.0, 1.07, ss(u));
      g.save(); e.save();
      g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
      e.translate(W / 2, H / 2); e.scale(zoom, zoom); e.translate(-W / 2, -H / 2);

      g.drawImage(A.alley.night.c, -240, 0);
      e.drawImage(A.alley.night.e, -240, 0);

      drawVendingBooth(g, e, PAL.night, W / 2, H * 0.50, 0.96, { mode: 'idle', cupPresent: true });
      steamCurls(g, e, W / 2, H * 0.50 + 140, t, 0.9);

      const qt = q12(t), stepIn = eo(seg(u, 0.0, 0.45));
      // Kai Left, Ren Right stepping out of neon shadows
      const pSt = (t >= T.thunder && t < T.thunder + 0.16) ? PAL.day : PAL.night;
      g.save(); g.translate(lerp(W * 0.12, W * 0.24, stepIn), H * 0.72); g.scale(1.18, 1.18);
      kaiHead(g, pSt, { view: 'q', expr: 'determined', ph: qt * 0.6, wind: 0.45, skinRim: '#64f0ff' });
      g.restore();

      g.save(); g.translate(lerp(W * 0.88, W * 0.76, stepIn), H * 0.71); g.scale(-1.18, 1.18);
      renHead(g, pSt, { view: 'q', expr: 'smug', visor: 'glint', ph: qt * 0.8, wind: 0.65, skinRim: '#ff5488' });
      g.restore();

      rain(g, e, Math.floor(t * 12), { n: 220, ang: 0.24, a: 0.35 });
      splashes(g, Math.floor(t * 12), H * 0.78, H * 0.96, 38);
      g.restore(); e.restore();

      flashOverlay(g, t, T.thunder, 0.22, '#dbeeff', 0.82);
      g._shotTexts = drawChromeTitle(g, e, t, W, H);
      return { bloom: 0.82, halo: 0.22 };
    },

    // ── S03: Medium Two-Shot Banter (8.71..21.29s) ──
    s03_banter({ t, g, e, A, vo, durs, lips }) {
      const W = g.canvas.width, H = g.canvas.height;
      const qt = q12(t), d12 = Math.floor(t * 12);
      g.drawImage(A.alley.night.c, -260, -20);
      e.drawImage(A.alley.night.e, -260, -20);
      drawVendingBooth(g, e, PAL.night, W / 2, H * 0.48, 0.88, { mode: 'idle', cupPresent: true });
      steamCurls(g, e, W / 2, H * 0.48 + 130, t, 0.85);

      const kaiLip = lipLevel(vo, durs, lips, 'KAI', t);
      const renLip = lipLevel(vo, durs, lips, 'REN', t);
      const kaiTalkBounce = kaiLip > 0.2 ? Math.sin(qt * 18) * 5 : 0;
      const stomachShake = (t >= T.stomach && t < T.stomach + 0.55) ? Math.sin(qt * 45) * 6 : 0;
      const dropSweat = t >= T.drop + 0.4 && t < 17.8;

      // Kai Left (bust close-up, cobalt coat)
      g.save(); g.translate(W * 0.26 + stomachShake, H * 0.62 + kaiTalkBounce); g.scale(1.85, 1.85);
      LWK.k = 0.85;
      kaiHead(g, PAL.night, {
        view: 'q',
        expr: t >= T.stomach ? 'shock' : (kaiLip > 0.2 ? 'talk' : 'determined'),
        mouthOpen: kaiLip,
        open: blinkVal(t, 1),
        sweat: dropSweat || (t >= T.stomach),
        ph: qt * 0.5, wind: 0.35, skinRim: '#64f0ff',
      });
      LWK.k = 1;
      g.restore();

      // Ren Right (bust close-up facing left, crimson scarf fluttering)
      g.save(); g.translate(W * 0.74, H * 0.61 + (renLip > 0.2 ? Math.sin(qt * 14) * 3 : 0)); g.scale(-1.85, 1.85);
      LWK.k = 0.85;
      renHead(g, PAL.night, {
        view: 'q',
        expr: renLip > 0.2 ? 'talk' : 'smug',
        visor: t > 15.0 && t < 17.6 ? 'glint' : 'on',
        mouthOpen: renLip,
        open: blinkVal(t, 2.3),
        ph: qt * 0.7, wind: 0.6, skinRim: '#ff5488',
      });
      LWK.k = 1;
      g.restore();

      rain(g, e, d12, { n: 200, ang: 0.24, a: 0.32 });
      return { bloom: 0.78, halo: 0.20 };
    },

    // ── S04: Split Extreme Close-Up -> Eyes Glint Standoff (21.29..27.10s) ──
    s04_eyes({ t, u, g, e, vo, durs, lips }) {
      const W = g.canvas.width, H = g.canvas.height;
      const qt = q12(t), renLip = lipLevel(vo, durs, lips, 'REN', t);
      g.fillStyle = '#0d0f1f'; g.fillRect(0, 0, W, H);

      // Top Left Panel: Kai Extreme Close-Up
      g.save();
      g.beginPath(); g.rect(0, 0, W, H * 0.5 - 6); g.clip();
      g.fillStyle = '#111936'; g.fillRect(0, 0, W, H * 0.5);
      speedLines(g, Math.floor(t * 8), { type: 'horiz', col: '#2f65c4', n: 35, a: 0.32, hmax: 5 });
      g.translate(W * 0.54 + lerp(-24, 10, ss(u)), H * 0.30); g.scale(3.1, 3.1);
      LWK.k = 0.55;
      kaiHead(g, PAL.night, { view: 'q', expr: 'determined', sweat: true, ph: qt * 0.4, wind: 0.25, skinRim: '#64f0ff' });
      LWK.k = 1;
      g.restore();

      // Bottom Right Panel: Ren Extreme Close-Up
      g.save();
      g.beginPath(); g.rect(0, H * 0.5 + 6, W, H * 0.5); g.clip();
      g.fillStyle = '#1f102b'; g.fillRect(0, H * 0.5, W, H * 0.5);
      speedLines(g, Math.floor(t * 8) + 9, { type: 'horiz', col: '#cf3460', n: 35, a: 0.34, hmax: 5 });
      g.translate(W * 0.46 + lerp(24, -10, ss(u)), H * 0.77); g.scale(-3.1, 3.1);
      LWK.k = 0.55;
      renHead(g, PAL.night, {
        view: 'q', expr: 'smug',
        visor: t >= T.glint ? 'glint' : 'tilted',
        mouthOpen: renLip, ph: qt * 0.6, wind: 0.45, skinRim: '#ff5488',
      });
      LWK.k = 1;
      g.restore();

      // Split neon divider + eye glint flare
      g.fillStyle = '#ffffff'; g.fillRect(0, H * 0.5 - 5, W, 10);
      e.fillStyle = '#ff4a88'; e.fillRect(0, H * 0.5 - 8, W, 16);
      if (t >= T.glint && t < T.glint + 0.65) {
        const gu = (t - T.glint) / 0.65;
        flare(e, W * 0.48, H * 0.78, Math.sin(gu * Math.PI) * 1.15, '#ffd166', { ghosts: false, streak: 520 });
      }
      return { bloom: 0.90, halo: 0.26 };
    },

    // ── S05: Anime Overdrive Parody -> Silence #2 -> 2-Frame Impact Frame (27.10..40.65s) ──
    s05_overdrive({ t, g, e, A, vo, durs, lips }) {
      const W = g.canvas.width, H = g.canvas.height;
      const qt = q12(t), d12 = Math.floor(t * 12);
      const kaiLip = lipLevel(vo, durs, lips, 'KAI', t);
      const renLip = lipLevel(vo, durs, lips, 'REN', t);

      // Check strict 2-frame Impact Flash at T.impact (bar 20.5 = 39.677s, duration ~0.085s = 2 frames @ 24fps)
      if (t >= T.impact && t < T.impact + 0.09) {
        const inv = Math.floor((t - T.impact) * 24) % 2 === 0;
        g.fillStyle = inv ? '#ffffff' : '#160b24';
        g.fillRect(0, 0, W, H);
        speedLines(g, d12 + 50, { type: 'radial', cx: W * 0.62, cy: H * 0.50, col: inv ? '#160b24' : '#ffffff', n: 120, r0: 90, a: 0.95 });
        sparks(g, e, W * 0.62, H * 0.50, d12, 22, '#ff3d60', 380);
        platinumCard(g, e, PAL.overdrive, W * 0.62, H * 0.50, -0.15, 2.2, '#ffffff');
        return { contrast: 0.45, sat: 0.2, bloom: 1.2 };
      }

      // Silence #2: Slow-motion zoomed focus on glowing Platinum Card approaching Kiosk Sensor!
      if (t >= T.silence2) {
        const su = seg(t, T.silence2, T.impact);
        g.drawImage(A.alley.night.c, -260, -10);
        g.fillStyle = rgba('#0d0b1a', 0.62); g.fillRect(0, 0, W, H);
        speedLines(g, d12 + 7, { type: 'radial', cx: W * 0.68, cy: H * 0.50, col: '#2f65c4', n: 50, r0: 260, a: 0.35 });
        drawVendingBooth(g, e, PAL.overdrive, W * 0.72, H * 0.54, lerp(1.5, 1.85, ss(su)), { mode: 'idle', cupPresent: true });
        const cx = lerp(W * 0.24, W * 0.58, eo(su));
        const cy = lerp(H * 0.62, H * 0.49, eo(su));
        platinumCard(g, e, PAL.overdrive, cx, cy, lerp(-0.35, -0.05, su), lerp(1.65, 2.1, su), '#64f0ff');
        if (t > T.impact) {
          // Aftershock ripple fade cleanly into S06
          sparks(g, e, W * 0.62, H * 0.50, d12, 16, '#64f0ff', 280);
        }
        return { bloom: 1.05, halo: 0.30, contrast: 0.22 };
      }

      // Quick comic cut to Ren deadpan reaction (32.4..36.0s)
      if (t >= 32.4 && t < 36.0) {
        g.drawImage(A.alley.night.c, -300, -10);
        e.drawImage(A.alley.night.e, -300, -10);
        speedLines(g, d12, { type: 'horiz', col: '#64f0ff', n: 30, a: 0.22 });
        g.save(); g.translate(W * 0.52, H * 0.58); g.scale(-2.35, 2.35);
        LWK.k = 0.75;
        renHead(g, PAL.night, { view: 'q', expr: 'smug', visor: 'tilted', mouthOpen: renLip, ph: qt * 0.6, wind: 0.5, skinRim: '#64f0ff' });
        LWK.k = 1;
        g.restore();
        rain(g, e, d12, { n: 180, ang: 0.24, a: 0.28 });
        return { bloom: 0.80, halo: 0.20 };
      }

      // Kai Overdrive Action Yell!
      g.fillStyle = '#180c2c'; g.fillRect(0, 0, W, H);
      speedLines(g, d12, { type: 'radial', cx: W * 0.45, cy: H * 0.46, col: '#ff4274', n: 105, r0: 140, a: 0.85 });
      speedLines(g, d12 + 3, { type: 'radial', cx: W * 0.45, cy: H * 0.46, col: '#64f0ff', n: 45, r0: 190, a: 0.65 });

      const shakeX = Math.sin(qt * 38) * 6, shakeY = Math.cos(qt * 44) * 5;
      g.save();
      g.translate(W * 0.44 + shakeX, H * 0.59 + shakeY);
      g.rotate(-0.06);
      g.scale(2.4, 2.4);
      LWK.k = 0.72;
      kaiHead(g, PAL.overdrive, { view: 'front', expr: 'yell', mouthOpen: Math.max(0.5, kaiLip), ph: qt * 1.1, wind: 0.9, skinRim: '#64f0ff' });
      LWK.k = 1;
      g.restore();

      const pY = H * 0.66 + Math.sin(qt * 22) * 8;
      platinumCard(g, e, PAL.overdrive, W * 0.72, pY, -0.22, 1.9, '#64f0ff');
      flare(e, W * 0.72, pY, 0.95, '#64f0ff', { ghosts: false, streak: 700 });
      return { bloom: 1.0, halo: 0.28, sat: 1.15 };
    },

    // ── S06: Hard Cut Fluorescent Flat -> CARD DECLINED & Jaw Drop (40.65..53.23s) ──
    s06_declined({ t, g, e, vo, durs, lips }) {
      const W = g.canvas.width, H = g.canvas.height;
      const qt = q12(t);
      const botLip = lipLevel(vo, durs, lips, 'BOT', t);
      const kaiLip = lipLevel(vo, durs, lips, 'KAI', t);

      // Harsh flat 120Hz fluorescent overhead lighting — zero heroic bloom!
      g.fillStyle = '#182022'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#222b2e'; g.fillRect(0, 0, W, H * 0.28);

      const texts = [];
      if (t < T.jawdrop) {
        // Cut A: Deadpan close-up on Clerk-Bot 88 blinking CARD DECLINED!
        drawVendingBooth(g, e, PAL.flat, W / 2, H * 0.56, 1.75, { mode: 'declined', mouthOpen: botLip, cupPresent: true });
      } else if (t < T.receipt0) {
        // Cut B: Kai in pure shock comic JAWDROP!
        speedLines(g, Math.floor(t * 12), { type: 'radial', cx: W / 2, cy: H * 0.52, col: '#3b4a52', n: 64, r0: 140, a: 0.5 });
        const jitter = (Math.floor(t * 12) % 2 ? 4 : -4);
        g.save(); g.translate(W / 2 + jitter, H * 0.58); g.scale(2.35, 2.35);
        LWK.k = 0.72;
        kaiHead(g, PAL.flat, { view: 'q', expr: 'jawdrop', mouthOpen: Math.max(0.7, kaiLip), sweat: true, wind: 0.05 });
        LWK.k = 1;
        g.restore();
      } else {
        // Cut C: Split Kiosk Bot (left) + Deflated Kai (right) + Clear Readable Receipt Banner!
        drawVendingBooth(g, e, PAL.flat, W * 0.34, H * 0.58, 1.25, { mode: 'declined', mouthOpen: botLip, cupPresent: true });
        g.save(); g.translate(W * 0.72, H * 0.68); g.scale(-1.85, 1.85);
        LWK.k = 0.85;
        kaiHead(g, PAL.flat, { view: 'q', expr: 'shock', sweat: true, wind: 0.02 });
        LWK.k = 1;
        g.restore();

        // Crisp kiosk receipt popup on top right (no subtitle overlap!)
        const rx = W * 0.54, ry = H * 0.14, rw = 660, rh = 86;
        g.fillStyle = '#f4f0e4'; g.fillRect(rx, ry, rw, rh);
        g.strokeStyle = '#ff384e'; g.lineWidth = 4; g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
        g.fillStyle = '#18141c'; g.font = '700 32px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const rTxt = 'TOTAL $2.50 · CARD DECLINED';
        g.fillText(rTxt, rx + rw / 2, ry + rh / 2);
        texts.push({ id: 'kiosk_receipt', text: rTxt, x0: rx, y0: ry, x1: rx + rw, y1: ry + rh });
      }
      g._shotTexts = texts;
      return { bloom: 0.38, halo: 0.06, sat: 0.78, contrast: 0.05 };
    },

    // ── S07: Coin Clink & Warm Golden Amber Truce (53.23..62.90s) ──
    s07_truce({ t, g, e, A, vo, durs, lips }) {
      const W = g.canvas.width, H = g.canvas.height;
      const qt = q12(t), d12 = Math.floor(t * 12);
      const isWarm = t >= T.coin;
      const P = isWarm ? PAL.warm : PAL.night;
      const plate = isWarm ? A.alley.warm : A.alley.night;
      g.drawImage(plate.c, -250, -10);
      e.drawImage(plate.e, -250, -10);

      drawVendingBooth(g, e, P, W / 2, H * 0.50, 0.96, { mode: isWarm ? 'brew' : 'idle', cupPresent: true });
      steamCurls(g, e, W / 2, H * 0.50 + 135, t, 1.35, '#ffe8b8');

      // Spinning coin arc before T.coin!
      if (t < T.coin + 0.35) {
        const cu = clamp((t - (T.truce + 0.1)) / (T.coin - T.truce), 0, 1);
        const cx = lerp(W * 0.64, W * 0.55, cu), cy = lerp(H * 0.60, H * 0.48, cu) - Math.sin(cu * Math.PI) * 90;
        g.save(); g.translate(cx, cy); g.scale(Math.cos(t * 24), 1);
        cel(g, poly([[-22, -22], [22, -22], [22, 22], [-22, 22]]), { f: '#ffd166', s: '#b87d1a', l: '#4a2e08', lw: 2.5 });
        g.restore();
        if (e) flare(e, cx, cy, 0.45, '#ffd166', { ghosts: false, streak: 240 });
      }

      const renLip = lipLevel(vo, durs, lips, 'REN', t);
      const kaiLip = lipLevel(vo, durs, lips, 'KAI', t);

      g.save(); g.translate(W * 0.25, H * 0.65); g.scale(1.65, 1.65);
      LWK.k = 0.85;
      kaiHead(g, P, { view: 'q', expr: isWarm ? 'smileopen' : 'neutral', mouthOpen: kaiLip, open: blinkVal(t, 0.7), ph: qt * 0.4, wind: 0.2, skinRim: '#ffd166' });
      LWK.k = 1;
      g.restore();

      g.save(); g.translate(W * 0.75, H * 0.64); g.scale(-1.65, 1.65);
      LWK.k = 0.85;
      renHead(g, P, { view: 'q', expr: 'smileopen', visor: isWarm ? 'up' : 'tilted', mouthOpen: renLip, open: blinkVal(t, 1.9), ph: qt * 0.4, wind: 0.25, skinRim: '#ffd166' });
      LWK.k = 1;
      g.restore();

      rain(g, e, d12, { n: 170, ang: 0.2, a: 0.26, col: '#ffe8c2' });
      flashOverlay(g, t, T.coin, 0.28, '#ffd98a', 0.65);
      return { bloom: 0.85, halo: 0.22, tint: isWarm ? [1.04, 0.99, 0.92] : [1, 0.98, 0.97] };
    },

    // ── S08: Crane Up Skyline + End Card + VHS Blue Stop (62.90..69.68s) ──
    s08_end({ t, g, e, A }) {
      const W = g.canvas.width, H = g.canvas.height;
      if (t >= T.tapestop) {
        // VHS tape-stop cobalt blue screen (NOT black void!)
        g.fillStyle = '#0e286e'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#d4e4ff'; g.font = '700 44px "Barlow SC"'; g.textAlign = 'left'; g.textBaseline = 'top';
        g.fillText('STOP  ■   SP   0:01:09', 96, 84);
        return { track: 0.82, bloom: 0.35, scan: 0.28, noiseA: 0.04 };
      }

      const craneY = lerp(0, 260, eo(seg(t, T.crane, T.endcard + 0.5)));
      g.drawImage(A.alley.warm.c, -240, craneY * 0.55 - 80);
      e.drawImage(A.alley.warm.e, -240, craneY * 0.55 - 80);

      // Pull-back silhouetted duo sharing warm ramen booth
      drawVendingBooth(g, e, PAL.sil, W / 2, H * 0.72 + craneY * 0.8, 0.65, { mode: 'brew', cupPresent: true });
      steamCurls(g, e, W / 2, H * 0.72 + craneY * 0.8 + 80, t, 0.8, '#ffe6b0');

      const d12 = Math.floor(t * 12);
      rain(g, e, d12, { n: 190, ang: 0.2, a: 0.30, col: '#cfe8ff' });

      const texts = [];
      if (t >= T.endcard) {
        const ea = clamp((t - T.endcard) / 0.35, 0, 1);
        g.save(); g.globalAlpha = ea;
        g.fillStyle = rgba('#0b0f22', 0.66); g.fillRect(0, 0, W, H);
        const cx = W / 2, cy = H * 0.42;

        g.font = 'italic 800 84px Kanit'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const mainT = 'NEXT SHIFT · EP 02';
        g.strokeStyle = '#120820'; g.lineWidth = 12; g.strokeText(mainT, cx, cy);
        g.fillStyle = '#ffd166'; g.fillText(mainT, cx, cy);
        texts.push({ id: 'end_next', text: mainT, x0: cx - 380, y0: cy - 48, x1: cx + 380, y1: cy + 48 });

        g.font = '400 32px "Dela Gothic One"'; g.fillStyle = '#78ecff';
        const subT = 'MIDNIGHT CEL · SUBSCRIBE';
        g.fillText(subT, cx, cy + 78);
        texts.push({ id: 'end_sub', text: subT, x0: cx - 320, y0: cy + 56, x1: cx + 320, y1: cy + 102 });

        // Fine-print third-party attribution (flagged pass:true per DIRECTOR.md §11 & readcheck.mjs contract)
        g.font = '600 20px "Barlow SC"'; g.fillStyle = rgba('#d4d8eb', 0.85);
        g.fillText(CREDITS, cx, H - 56);
        texts.push({ id: 'credits', text: CREDITS, x0: cx - 640, y0: H - 72, x1: cx + 640, y1: H - 40, pass: true });
        g.restore();

        e.save(); e.globalAlpha = ea * 0.55;
        e.font = 'italic 800 84px Kanit'; e.textAlign = 'center'; e.textBaseline = 'middle';
        e.fillStyle = '#ff9642'; e.fillText(mainT, cx, cy);
        e.restore();
      }
      g._shotTexts = texts;
      return { bloom: 0.76, halo: 0.20 };
    },
  };
}

export { drawChromeTitle };
