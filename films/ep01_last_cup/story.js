// Midnight Cel EP01 — Master Timeline (124 BPM, 36 Bars = 69.68s)
export const BPM = 124;
export const BEAT = 60 / BPM;
export const BAR = 4 * BEAT;
export const bar = n => n * BAR;
export const beat = n => n * BEAT;
export const DUR = 69.68;

// Authentic 80s limited cel quantization (characters on 12fps twos, mouths/eyes on 8fps threes)
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8  = t => Math.floor(t * 8  + 1e-6) / 8;

export const T = {
  powerDone: 0.55,
  reveal:    bar(2),        // 3.871 s: S02 Alley Reveal
  thunder:   bar(3.5),      // 6.774 s: Thunder lightning flash
  title0:    5.15,          // Chrome Title enters cleanly (holds 3.45s >= 2.57s readcheck)
  title1:    8.60,
  banter:    bar(4.5),      // 8.710 s: S03 Two-Shot Banter
  drop:      bar(8.1),      // 15.677 s: Kai badge drop glance
  stomach:   bar(9.8),      // 18.968 s: Stomach rumble gag
  silence1:  bar(11),       // 21.290 s: S04 Standoff Silence #1
  glint:     bar(12.0),     // 23.226 s: Eye glint chime
  overdrive: bar(14),       // 27.097 s: S05 Anime Overdrive parody
  silence2:  bar(19.6),     // 37.935 s: Slow-mo freeze before tap
  impact:    bar(20.5),     // 39.677 s: 2-frame Impact Frame!
  declined:  bar(21),       // 40.645 s: S06 Hard flat fluorescent cut -> CARD DECLINED
  jawdrop:   bar(23.75),    // 45.968 s: Kai shock bust
  receipt0:  48.20,         // Receipt banner enters (holds 4.6s -> clear readcheck)
  receipt1:  52.80,
  truce:     bar(27.5),     // 53.226 s: S07 Coin Clink + Warm Amber Shift
  coin:      bar(28.0),     // 54.194 s: Coin clink!
  ding:      bar(28.35),    // 54.871 s: Hot broth dispensed ding!
  crane:     bar(32.5),     // 62.903 s: S08 Crane Up
  endcard:   bar(33.5),     // 64.839 s: End card (holds 3.55s cleanly!)
  tapestop:  68.40,         // VHS tape stop blue screen
};

export const SHOTS = [
  [0,          T.reveal,    's01_insert'],
  [T.reveal,   T.banter,    's02_reveal'],
  [T.banter,   T.silence1,  's03_banter'],
  [T.silence1, T.overdrive, 's04_eyes'],
  [T.overdrive,T.declined,  's05_overdrive'],
  [T.declined, T.truce,     's06_declined'],
  [T.truce,    T.crane,     's07_truce'],
  [T.crane,    DUR,         's08_end'],
];

export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

// Sample precomputed 24Hz RMS WAV envelope -> 0..1 lip openness quantized at 8fps threes!
export function activeVoice(vo, durs, t) {
  for (const v of vo) {
    const d = durs[v.id] ?? 2.0;
    if (t >= v.t && t < v.t + d) return v;
  }
  return null;
}

export function lipLevel(vo, durs, lips, who, t) {
  const qt = q8(t);
  const v = activeVoice(vo, durs, qt);
  if (!v || v.who !== who) return 0;
  const arr = lips[v.id];
  if (!arr || !arr.length) return 0.6;
  const idx = Math.min(arr.length - 1, Math.max(0, Math.floor((qt - v.t) * 24)));
  return arr[idx];
}

export const CREDITS = 'Original score, sound & animation: Midnight Cel Studio (NumPy · Canvas · WebGL2) | Voices: Kokoro TTS (Apache 2.0) | Fonts: Kanit, Dela Gothic One, Barlow SC (OFL 1.1)';
