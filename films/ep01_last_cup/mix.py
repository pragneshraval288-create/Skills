# -*- coding: utf-8 -*-
"""Midnight Cel EP01 — Audio Mix (score + alley rain + foley + Kokoro cast + Clerk-Bot speaker EQ) -> mix.wav"""
import sys, os, json, numpy as np, soundfile as sf, soxr
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..', '..', '04_GitHub_and_Skills', 'lemo-opuscar', 'core', 'audio')))
from sfx import *

E = json.load(open(os.path.join(HERE, 'events.json'), encoding='utf-8'))
DUR = float(E['dur'])
N = int(round(DUR * SR))
tt = np.arange(N) / SR
rng = np.random.default_rng(88)

def curve(keys):
    k = np.array(keys, float)
    return np.interp(tt, k[:, 0], k[:, 1])

def stereo(x, pan=0.0):
    l = np.cos((pan + 1.0) * np.pi / 4.0) * 1.414
    r = np.sin((pan + 1.0) * np.pi / 4.0) * 1.414
    return np.stack([x * l, x * r], axis=1)

# —— 1. Ambience: 2:58 AM Neon Alley Rain + Fluorescent Hum ——
rain_g = curve([
    (0.0, 0.50), (8.7, 0.35), (21.2, 0.65), (23.7, 0.45),
    (27.1, 0.35), (37.9, 0.50), (39.6, 0.10), (40.6, 0.15),
    (53.2, 0.38), (62.9, 0.48), (68.4, 0.12), (DUR, 0.0),
])
rain_bed = hp(lp(noise(DUR), 6800), 320) * 0.16
drops = np.zeros(N)
idx = rng.integers(0, N, 6500)
drops[idx] = rng.uniform(0.25, 1.0, len(idx))
drops = bp(drops, 1800, 8800) * 1.4
rain_mono = (rain_bed + drops) * rain_g

# Harsh fluorescent 120Hz kiosk ballast buzz during CARD DECLINED (40.65 .. 53.23 s)
buzz_g = curve([(0, 0), (40.60, 0), (40.68, 0.65), (53.15, 0.65), (53.30, 0), (DUR, 0)])
buzz = (np.sin(2 * np.pi * 120 * tt) * 0.5 + np.sin(2 * np.pi * 240 * tt) * 0.25 + bp(noise(DUR), 400, 2200) * 0.08) * 0.22 * buzz_g

# Gentle neon city hum (low rumble)
city = lp(brown(DUR), 260) * 0.08 * curve([(0, 0.6), (39.5, 0.5), (40.6, 0.15), (53.2, 0.45), (68.5, 0.0)])
amb = stereo(rain_mono * 0.8, -0.32) + stereo(np.roll(rain_mono, 5201) * 0.8, 0.32) + stereo(buzz, 0.0) + stereo(city, 0.0)

# —— 2. Event Foley ——
def buzz_declined(v=1.0):
    d = 0.62
    tv = t_(d)
    b1 = (np.sin(2 * np.pi * 195 * tv) + 0.6 * np.sin(2 * np.pi * 390 * tv)) * (tv < 0.22)
    b2 = (np.sin(2 * np.pi * 155 * tv) + 0.6 * np.sin(2 * np.pi * 310 * tv)) * ((tv >= 0.28) & (tv < 0.58))
    return norm(bp(np.tanh((b1 + b2) * 2.5), 140, 2600)) * v

def coin_clink(v=1.0):
    d = 0.7
    tv = t_(d)
    ring = sum(a * np.sin(2 * np.pi * f * tv) * env_exp(d, tau) for f, a, tau in [(3420, 1.0, 0.22), (5180, 0.65, 0.16), (7840, 0.45, 0.11)])
    hit = click(1.4, 0.7)
    ring[:len(hit)] += hit[:len(ring)]
    return norm(ring) * v

def thunder_crack(v=1.0):
    d = 1.6
    tv = t_(d)
    cr = hp(noise(0.18), 1800) * env_exp(0.18, 0.04)
    rb = lp(brown(d), 220) * np.exp(-tv / 0.55)
    out = rb.copy()
    out[:len(cr)] += cr * 0.8
    return norm(out) * v

def belly_rumble(v=1.0):
    d = 0.65
    tv = t_(d)
    f = 95 - 38 * (tv / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.4 * np.sin(2 * ph)) * np.sin(np.pi * tv / d)) * v

def sweep_whoosh(d=0.45, f0=450, f1=4800, v=1.0):
    n = noise(d)
    out = np.zeros_like(n)
    step = 480
    for i in range(0, len(n), step):
        u = i / max(1, len(n))
        f = f0 * (f1 / f0) ** u
        hi = min(len(n), i + step)
        seg = bp(n[max(0, i - 1600):hi], f * 0.7, min(f * 1.35, 19000))[-(hi - i):]
        out[i:hi] = seg
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.4) * v

def tape_stop(d=0.9, v=1.0):
    tv = t_(d)
    nz = bp(noise(d), 800, 6000) * (1 - tv / d) * 0.4
    tone = np.sin(2 * np.pi * np.cumsum(380 * (1 - tv / d) ** 2 + 30) / SR) * 0.6 * (1 - tv / d)
    return norm(nz + tone) * v

def S(*xs):
    n = max(len(x) for x in xs)
    return sum(np.pad(x, (0, n - len(x))) for x in xs)

sfxb = np.zeros((N, 2))
G = dict(crton=0.38, step=0.35, thunder=0.85, glint=0.35, whoosh=0.45, drop=0.42, stomach=0.42,
         charge=0.48, impact=1.0, buzz=0.72, coin=0.65, ding=0.55, tapestop=0.48)

for e in E['ev']:
    ty, t0, v = e['type'], e['t'], float(e.get('v', 1.0))
    pan = float(e.get('pan', 0.0))
    if ty == 'crton':
        d = 1.1; tt_ = t_(d)
        x = S(thump(1.0, 58) * 0.75, np.sin(2 * np.pi * 15620 * tt_) * 0.04 * np.exp(-tt_ / 0.7) + hp(noise(d), 4200) * np.exp(-tt_ / 0.04) * 0.25) * v
    elif ty == 'step':
        x = norm(S(thump(0.7, 95)[:int(0.09 * SR)], bp(noise(0.09), 1500, 6500) * env_exp(0.09, 0.02))) * v
    elif ty == 'thunder':
        x = thunder_crack(v)
    elif ty == 'drop':
        x = clack(1.3, v)
    elif ty == 'stomach':
        x = belly_rumble(v)
    elif ty == 'glint':
        x = ding(v * 0.5)[:int(0.6 * SR)]
    elif ty == 'whoosh':
        x = sweep_whoosh(e.get('d', 0.42), 500, 5200, v)
    elif ty == 'charge':
        x = sweep_whoosh(e.get('d', 1.2), 260, 2400, v)
    elif ty == 'impact':
        x = norm(S(thump(1.0, 48), lp(noise(0.32), 2200) * env_exp(0.32, 0.07) * 0.8, crash(0.7) * 0.45)) * v
    elif ty == 'buzz':
        x = buzz_declined(v)
    elif ty == 'coin':
        x = coin_clink(v)
    elif ty == 'ding':
        x = ding(v)
    elif ty == 'tapestop':
        x = tape_stop(e.get('d', 0.9), v)
    else:
        continue
    add(sfxb, x, t0, G.get(ty, 0.5), pan)

# —— 3. Voices (Kokoro cast with pan + Bot 88 speaker bandpass) ——
VO = json.load(open(os.path.join(HERE, 'vo_cues.json'), encoding='utf-8'))
vob = np.zeros((N, 2))
for vinfo in VO:
    vid, t0, who = vinfo['id'], vinfo['t'], vinfo['who']
    y, sr = sf.read(os.path.join(HERE, 'voices', f'{vid}.wav'))
    if sr != SR:
        y = soxr.resample(y, sr, SR, quality='HQ')
    y = y / (np.abs(y).max() + 1e-9)
    y = limit(y, 0.5, 0.005) / 0.5
    y = compress(y, 0.3, 3.0)
    pan = -0.18 if who == 'KAI' else (0.18 if who == 'REN' else 0.0)
    if who == 'BOT':
        y = radio(y) * 0.92  # 380-2800 Hz kiosk speaker character!
    else:
        room = np.convolve(y, np.exp(-np.arange(int(0.06 * SR)) / (0.015 * SR)) * rng.standard_normal(int(0.06 * SR)) * 0.015)[:len(y)]
        y = y + room
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * 0.13
    add(vob, y, t0, 1.0, pan)

# —— 4. Music + Vocal Ducking (-10 dB under voices) ——
mus, sr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
if sr != SR:
    mus = soxr.resample(mus, sr, SR, quality='HQ')
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))

act = (np.abs(vob).max(1) > 0.012).astype(float)
env_act = np.clip(uniform_filter1d(maximum_filter1d(act, int(0.32 * SR)), int(0.24 * SR)), 0.0, 1.0)
duck_mus = 1.0 - 0.68 * env_act    # ~ -10 dB music ducking under spoken lines
duck_amb = 1.0 - 0.35 * env_act

MUS, AMB, SFX, VOX = 0.85, 0.42, 0.82, 1.85
mix = mus * MUS * duck_mus[:, None] + amb * AMB * duck_amb[:, None] + sfxb * SFX + vob * VOX
p999 = np.percentile(np.abs(mix), 99.98)
if p999 > 0:
    mix *= 0.96 / p999
for c in range(2):
    mix[:, c] = limit(mix[:, c], 0.95)

sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return 20.0 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
print(f"mix.wav written ({len(mix)/SR:.2f}s) | peak={np.abs(mix).max():.3f} | full RMS={rms(mix):.1f} dB")
for nm, x in [('music', mus * MUS), ('amb', amb * AMB), ('sfx', sfxb * SFX), ('voice', vob * VOX)]:
    print(f"  {nm:7s}: {rms(x):6.1f} dB")
