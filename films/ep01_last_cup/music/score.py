# -*- coding: utf-8 -*-
"""Midnight Cel EP01 — Original 124 BPM 80s Synth-Funk / City-Pop Score (Pure Vectorized NumPy + SciPy)
Bar map aligned 1:1 with story.js (36 bars @ 124 BPM = 69.68 s):
  Bar 0-2   : Neon Alley Rain Intro (warm sub pad + glassy FM bell shimmer + crisp slap pickup)
  Bar 2-4.5 : Alley Reveal & Chrome Title Hit (bar 3.5 thunder/brass punch)
  Bar 4.5-11: Two-Shot Banter Funk Groove (tight slap synth bass + FM keys + gated 80s drums, F minor)
  Bar 11-12.2: SILENCE #1 (hard mute @ bar 11 -> pure rain standoff, suspense swell bar 12.5-14)
  Bar 14-19.6: Overdrive Action Parody (driving 16th arpeggio + stereo saw brass stabs + double-kick)
  Bar 19.6-20.5: SILENCE #2 (slow-mo freeze before impact) -> Bar 20.5-21 IMPACT CHORD + CYMBAL
  Bar 21-27.5: DEAD STOP (music completely off! Flat kiosk fluorescent moment for CARD DECLINED)
  Bar 27.5-36: Warm Amber Truce (coin clink @ bar 28 -> lush FM EP maj9 + warm bells, Fmaj9->G9->Em7->Am9)
"""
import os, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
BPM = 124
BEAT = 60.0 / BPM
BAR = 4.0 * BEAT
DUR = 69.68
N = int(round(DUR * SR))
rng = np.random.default_rng(2026)

def T(bar, beat=0.0):
    return (bar * 4.0 + beat) * BEAT

def mtof(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def _sos(kind, f, o=2):
    return butter(o, f, kind, fs=SR, output='sos')

def lp(x, f, o=2):
    return sosfilt(_sos('low', min(f, SR * 0.45), o), x, axis=0)

def hp(x, f, o=2):
    return sosfilt(_sos('high', max(f, 15.0), o), x, axis=0)

def bp(x, lo, hi, o=2):
    return sosfilt(_sos('band', [max(lo, 20.0), min(hi, SR * 0.45)], o), x, axis=0)

def poly_saw(freq, n_samp, phase0=0.0):
    dt = np.full(n_samp, freq / SR, dtype=np.float64) if np.ndim(freq) == 0 else np.asarray(freq, dtype=np.float64) / SR
    ph = (phase0 + np.cumsum(dt)) % 1.0
    y = 2.0 * ph - 1.0
    m = ph < dt
    if np.any(m):
        x = ph[m] / dt[m]
        y[m] -= x + x - x * x - 1.0
    m = ph > (1.0 - dt)
    if np.any(m):
        x = (ph[m] - 1.0) / dt[m]
        y[m] -= x * x + x + x + 1.0
    return y

def adsr(dur, a=0.01, d=0.15, s=0.6, r=0.12):
    n = max(1, int(round((dur + r) * SR)))
    t = np.arange(n) / SR
    att = np.minimum(1.0, t / max(a, 1e-4))
    dec = s + (1.0 - s) * np.exp(-np.maximum(0.0, t - a) / max(d, 1e-4))
    env = np.where(t < a, att, dec)
    ig = min(int(dur * SR), n - 1)
    rel = env[ig] * np.exp(-np.maximum(0.0, t - dur) / max(r / 4.2, 1e-4))
    return np.where(t < dur, env, rel)

def place(buf, sig, t0, gain=1.0, pan=0.0):
    s = int(round(t0 * SR))
    if s >= len(buf) or s + len(sig) <= 0:
        return
    if s < 0:
        sig = sig[-s:]
        s = 0
    e = min(len(buf), s + len(sig))
    seg = sig[:e - s]
    l = np.cos((pan + 1.0) * np.pi / 4.0) * 1.4142
    r = np.sin((pan + 1.0) * np.pi / 4.0) * 1.4142
    if seg.ndim == 1:
        buf[s:e, 0] += seg * gain * l
        buf[s:e, 1] += seg * gain * r
    else:
        buf[s:e] += seg * gain

def make_ir(dur=1.2, rt60=0.8, damp=3600, seed=5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    dec = np.exp(-6.9 * t / rt60)
    ir = np.zeros((n, 2))
    for c in range(2):
        x = r.standard_normal(n) * dec
        w = np.clip(t / (rt60 * 0.45), 0.0, 1.0)
        ir[:, c] = x * (1.0 - w) * 0.55 + lp(x, damp, 1) * w
    ir[:int(0.015 * SR)] = 0.0
    ir /= max(1e-6, np.sqrt((ir ** 2).sum()) * 0.65)
    return ir

# ── Instruments (100% vectorized numpy/scipy) ──
def synth_kick(dur=0.28):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 46.0 + 130.0 * np.exp(-t / 0.022)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.095)
    click = lp(rng.standard_normal(n), 3200) * np.exp(-t / 0.004) * 0.45
    return np.tanh((body + click) * 1.25)

def synth_snare():
    d = 0.32
    n = int(d * SR)
    t = np.arange(n) / SR
    tone = np.sin(2.0 * np.pi * (185.0 + 95.0 * np.exp(-t / 0.015)) * t) * np.exp(-t / 0.07) * 0.55
    ns = bp(rng.standard_normal(n), 900, 8500) * np.exp(-t / 0.14) * 0.9
    gate = np.where(t < 0.17, 1.0, np.exp(-(t - 0.17) / 0.012))  # classic 80s gated snare
    return np.tanh((tone + ns) * gate * 1.4)

def synth_hat(open_hat=False):
    d = 0.24 if open_hat else 0.055
    n = int(d * SR)
    t = np.arange(n) / SR
    metal = sum(np.sign(np.sin(2.0 * np.pi * f * t)) for f in [312, 468, 632, 811, 1088])
    x = hp(metal + rng.standard_normal(n) * 0.45, 6200) * np.exp(-t / (0.08 if open_hat else 0.016))
    return x * 0.28

def synth_bass(midi, dur):
    f = mtof(midi)
    env = adsr(dur, a=0.004, d=0.14, s=0.38, r=0.05)
    n = len(env)
    t = np.arange(n) / SR
    y = poly_saw(f, n) * 0.65 + np.sin(2.0 * np.pi * f * t) * 0.55
    cutoff = 380.0 + 2400.0 * np.exp(-t / 0.065)
    # Chunked snappy lowpass emulation cleanly in scipy without slow sample-loop
    dark = lp(y, 450)
    bright = lp(y, 2600)
    snap = np.exp(-t / 0.07)
    out = dark * (1.0 - snap) + bright * snap
    return np.tanh(out * env * 1.3)

def synth_fm_ep(midi, dur, warmth=1.0):
    f = mtof(midi)
    env = adsr(dur, a=0.008, d=0.45, s=0.25, r=0.35)
    n = len(env)
    t = np.arange(n) / SR
    idx = (2.8 * warmth) * np.exp(-t / 0.12) + 0.45
    mod1 = np.sin(2.0 * np.pi * (f * 2.0) * t) * idx
    mod2 = np.sin(2.0 * np.pi * (f * 14.0) * t) * 0.5 * np.exp(-t / 0.03)
    car = np.sin(2.0 * np.pi * f * t + mod1 + mod2)
    return lp(car * env, 5200) * 0.52

def synth_brass(midi, dur, bright=1.0):
    f = mtof(midi)
    env = adsr(dur, a=0.025, d=0.12, s=0.78, r=0.14)
    n = len(env)
    y = (poly_saw(f * 0.996, n, 0.1) + poly_saw(f, n, 0.37) + poly_saw(f * 1.004, n, 0.71)) / 3.0
    out = lp(y, 1800.0 + 2600.0 * bright) * env
    return np.tanh(out * 1.15) * 0.55

def synth_pad(midi, dur):
    f = mtof(midi)
    env = adsr(dur, a=0.32, d=0.4, s=0.82, r=0.6)
    n = len(env)
    y = (poly_saw(f * 0.995, n, 0.2) + poly_saw(f * 1.005, n, 0.6)) * 0.5
    return lp(y * env, 1500) * 0.35

# Allocate stems
drums = np.zeros((N, 2))
bass  = np.zeros((N, 2))
keys  = np.zeros((N, 2))
brass = np.zeros((N, 2))
pad   = np.zeros((N, 2))
bells = np.zeros((N, 2))

# Chord maps (F minor funky alley -> Warm Fmaj9 truce)
# Bar 0..20 F minor progression: Fm7 -> DbMaj7 -> Bbm7 -> C7#9
FM_PROG = [
    (41, [53, 56, 60, 63]),   # Fm7
    (37, [53, 56, 60, 65]),   # DbMaj7
    (46, [53, 58, 61, 65]),   # Bbm7
    (48, [52, 58, 63, 67]),   # C7#9
]
TRUCE_PROG = [
    (41, [53, 57, 60, 64, 67]), # Fmaj9
    (43, [55, 59, 62, 65, 69]), # G9
    (40, [52, 55, 59, 62, 67]), # Em7
    (45, [57, 60, 64, 67, 71]), # Am9
]

kick_s = synth_kick()
snare_s = synth_snare()
ch_s = synth_hat(False)
oh_s = synth_hat(True)

# 1. Intro & Reveal (Bars 0..4.5)
for b in range(5):
    root, notes = FM_PROG[b % 4]
    d = min(BAR, T(4.5) - T(b))
    if d <= 0.1:
        break
    for nt in notes:
        place(pad, synth_pad(nt, d), T(b), 0.28, (nt % 5 - 2) * 0.15)
    # Shimmer bell motif
    for step, nt in enumerate([notes[3], notes[2], notes[3] + 12, notes[1] + 12]):
        tt = T(b, step * 1.0)
        if tt < T(4.5):
            place(bells, synth_fm_ep(nt, 0.55, warmth=1.4), tt, 0.35, -0.35 + step * 0.22)
# Title thunder brass stab at Bar 3.5!
for nt in [53, 60, 63, 68]:
    place(brass, synth_brass(nt, BEAT * 2.0, bright=1.2), T(3, 2.0), 0.38, (nt % 3 - 1) * 0.3)
place(drums, synth_snare(), T(4, 1.5), 0.7)

# 2. Banter Funk Groove (Bars 4.5..11.0)
for step in range(int(4.5 * 4), 11 * 4):
    b_idx = (step // 4) % 4
    beat_in_bar = step % 4
    t_now = step * BEAT
    root, notes = FM_PROG[b_idx]
    #Tight 80s drumbeat
    if beat_in_bar in (0, 2):
        place(drums, kick_s, t_now, 0.85, 0.0)
    if beat_in_bar in (1, 3):
        place(drums, snare_s, t_now, 0.72, 0.0)
    place(drums, ch_s, t_now, 0.55, 0.25)
    place(drums, oh_s if beat_in_bar == 3 else ch_s, t_now + BEAT * 0.5, 0.45, 0.25)
    # Funk slap bass octaves
    place(bass, synth_bass(root, BEAT * 0.42), t_now, 0.75, 0.0)
    if beat_in_bar in (0, 2):
        place(bass, synth_bass(root + 12, BEAT * 0.3), t_now + BEAT * 0.5, 0.62, 0.0)
    # Syncopated FM stabs
    if beat_in_bar in (0, 2):
        for nt in notes:
            place(keys, synth_fm_ep(nt, BEAT * 0.8), t_now + BEAT * 0.5, 0.26, -0.25)

# 3. Standoff Suspense (SILENCE #1: Bars 11.0..12.2 mute! Then high string swell 12.2..14.0)
for nt in [65, 68, 72]:
    place(pad, synth_pad(nt, T(14) - T(12.2)), T(12.2), 0.36, 0.0)
place(bells, synth_fm_ep(84, 1.2, warmth=1.6), T(12.2), 0.45, 0.2)

# 4. Overdrive Action Parody (Bars 14.0..19.6) -> SILENCE #2 (19.6..20.5) -> IMPACT (20.5..21.0)
for step in range(14 * 4, int(19.6 * 4)):
    b_idx = (step // 4) % 4
    beat_in_bar = step % 4
    t_now = step * BEAT
    root, notes = FM_PROG[b_idx]
    place(drums, kick_s, t_now, 1.0, 0.0)
    if beat_in_bar in (1, 3):
        place(drums, snare_s, t_now, 0.92, 0.0)
    for sub in range(4):
        place(drums, ch_s, t_now + sub * BEAT * 0.25, 0.48, -0.25 if sub % 2 else 0.25)
        arp_nt = notes[sub % len(notes)] + (12 if sub % 2 else 0)
        place(keys, synth_fm_ep(arp_nt, BEAT * 0.22, warmth=1.5), t_now + sub * BEAT * 0.25, 0.34, 0.2)
    place(bass, synth_bass(root, BEAT * 0.45), t_now, 0.95, 0.0)
    place(bass, synth_bass(root, BEAT * 0.35), t_now + BEAT * 0.5, 0.85, 0.0)
    if beat_in_bar == 0:
        for nt in notes:
            place(brass, synth_brass(nt, BEAT * 1.4, bright=1.35), t_now, 0.42, -0.3 + (nt % 3) * 0.3)
    if beat_in_bar == 2:
        for nt in notes:
            place(brass, synth_brass(nt + 12, BEAT * 0.7, bright=1.4), t_now + BEAT * 0.5, 0.36, 0.25)

# Impact Bar 20.5 tutti power chord (stops dead at Bar 21.0!)
for nt in [53, 60, 65, 68]:
    place(brass, synth_brass(nt, BEAT * 1.8, bright=1.5), T(20, 2.0), 0.55, 0.0)
place(drums, kick_s, T(20, 2.0), 1.1)
place(drums, snare_s, T(20, 2.0), 1.0)

# Hard zero cut across Bar 11.0..12.2, Bar 19.6..20.5, and Bar 21.0..27.5!
def mute_range(t0, t1, fade=0.015):
    a = max(0, int(round(t0 * SR)))
    b = min(N, int(round(t1 * SR)))
    k = int(fade * SR)
    for arr in (drums, bass, keys, brass, pad, bells):
        if a > k:
            arr[a - k:a] *= np.linspace(1.0, 0.0, k)[:, None]
        arr[a:b] = 0.0

mute_range(T(11.0), T(12.2))
mute_range(T(19.6), T(20.5))
mute_range(T(21.0), T(27.5))

# 5. Warm Amber Truce (Bars 27.5..35.8) -> gentle tail to 69.68s
for b_off, b in enumerate(range(28, 35)):
    root, notes = TRUCE_PROG[b_off % 4]
    t_b = T(b)
    for nt in notes:
        place(pad, synth_pad(nt, BAR * 0.95), t_b, 0.26, 0.0)
        place(keys, synth_fm_ep(nt, BAR * 0.9, warmth=0.85), t_b, 0.25, -0.2 + (nt % 4) * 0.14)
    place(bass, synth_bass(root, BEAT * 1.8), t_b, 0.65, 0.0)
    # Gentle slow-groove brush hi-hat + bell shimmer
    for beat_i in range(4):
        place(drums, ch_s, t_b + beat_i * BEAT, 0.28, 0.25)
    for step, nt in enumerate([notes[4], notes[3], notes[2], notes[4]]):
        place(bells, synth_fm_ep(nt + 12, 0.9, warmth=1.1), t_b + step * BEAT, 0.24, -0.3 + step * 0.2)

# Final gentle resolution chord at Bar 35 -> fade smoothly before VHS tape stop (68.5s)
for nt in [53, 57, 60, 64, 69]:
    place(keys, synth_fm_ep(nt, 3.0, warmth=0.75), T(35), 0.30, 0.0)

# Gated reverb bus on snare + bells/keys stereo glue
ir_drum = make_ir(dur=0.65, rt60=0.48, damp=4200, seed=11)
ir_hall = make_ir(dur=1.4, rt60=1.15, damp=3200, seed=22)
drums_rev = np.stack([fftconvolve(drums[:, c], ir_drum[:, c], mode='full')[:N] for c in range(2)], axis=1)
keys_rev  = np.stack([fftconvolve(keys[:, c] + bells[:, c], ir_hall[:, c], mode='full')[:N] for c in range(2)], axis=1)

score = drums * 0.85 + drums_rev * 0.32 + bass * 0.90 + keys * 0.72 + brass * 0.78 + pad * 0.58 + bells * 0.55 + keys_rev * 0.28

# Re-assert strict digital silence in Silence #1, Silence #2, and Dead Stop Card Declined!
a1, b1 = int(T(11.0) * SR), int(T(12.18) * SR)
a2, b2 = int(T(19.6) * SR), int(T(20.48) * SR)
a3, b3 = int(T(21.02) * SR), int(T(27.50) * SR)
for a, b in [(a1, b1), (a2, b2), (a3, b3)]:
    score[a:b] = 0.0

# Smooth fade out around VHS stop (68.4 -> 69.68)
f_a = int(68.4 * SR)
score[f_a:] *= np.linspace(1.0, 0.0, N - f_a)[:, None]

mx = np.abs(score).max()
if mx > 0:
    score = score * (0.88 / mx)

os.makedirs(os.path.join(HERE, 'stems'), exist_ok=True)
sf.write(os.path.join(HERE, 'score.wav'), score.astype(np.float32), SR)
sf.write(os.path.join(HERE, 'stems', 'bass.wav'), bass.astype(np.float32), SR)
sf.write(os.path.join(HERE, 'stems', 'drums.wav'), drums.astype(np.float32), SR)
json.dump({'bpm': BPM, 'dur': DUR, 'bar': BAR, 'beat': BEAT}, open(os.path.join(HERE, 'score.json'), 'w'), indent=2)

# Low-end balance audit (TECHNIQUE.md §5)
def rms_db(x):
    return float(20.0 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12))

over_s, over_e = int(T(14.0) * SR), int(T(19.6) * SR)
seg = score[over_s:over_e, 0]
low = lp(seg, 150)
print(f"score.wav written ({len(score)/SR:.2f}s) | peak={np.abs(score).max():.3f} | full RMS={rms_db(score):.1f} dB | overdrive sub-150Hz={rms_db(low):.1f} dB vs full overdrive={rms_db(seg):.1f} dB")
