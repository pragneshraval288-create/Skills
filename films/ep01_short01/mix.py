# -*- coding: utf-8 -*-
"""Midnight Cel Short 01 (9:16) — Mix reused from EP01 score segment & Kokoro WAVs"""
import sys, os, json, numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
EP01 = os.path.abspath(os.path.join(HERE, '..', 'ep01_last_cup'))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..', '..', '04_GitHub_and_Skills', 'lemo-opuscar', 'core', 'audio')))
from sfx import *

E = json.load(open(os.path.join(HERE, 'events.json'), encoding='utf-8'))
VO = json.load(open(os.path.join(HERE, 'vo_cues.json'), encoding='utf-8'))
DUR = float(E['dur'])
N = int(round(DUR * SR))
rng = np.random.default_rng(101)

# Extract overdrive score slice (Bar 14 = 27.097s for first 7.8s, hard mute during buzz/declined 8.15..20.6, then warm chord!)
sc, _ = sf.read(os.path.join(EP01, 'music', 'score.wav'))
mus = np.zeros((N, 2))
s_over = int(27.097 * SR)
l1 = int(7.80 * SR)
mus[:l1] = sc[s_over:s_over + l1]
s_warm = int(54.2 * SR)
l2 = N - int(20.6 * SR)
mus[int(20.6 * SR):] = sc[s_warm:s_warm + l2] * 0.85

# Ambience (alley rain + fluorescent buzz)
tt = np.arange(N) / SR
buzz_g = np.interp(tt, [0, 8.10, 8.20, 20.55, 20.65, DUR], [0, 0, 0.55, 0.55, 0, 0])
buzz = (np.sin(2 * np.pi * 120 * tt) * 0.5 + bp(noise(DUR), 400, 2000) * 0.1) * 0.2 * buzz_g
rain = hp(lp(noise(DUR), 6500), 320) * 0.12 * np.interp(tt, [0, 8.0, 8.2, 20.6, DUR], [0.4, 0.3, 0.1, 0.35, 0.1])
amb = np.stack([rain + buzz, np.roll(rain, 4100) + buzz], axis=1)

# SFX + Voices
def buzz_declined(v=1.0):
    d = 0.62; tv = t_(d)
    b1 = (np.sin(2 * np.pi * 195 * tv) + 0.6 * np.sin(2 * np.pi * 390 * tv)) * (tv < 0.22)
    b2 = (np.sin(2 * np.pi * 155 * tv) + 0.6 * np.sin(2 * np.pi * 310 * tv)) * ((tv >= 0.28) & (tv < 0.58))
    return norm(bp(np.tanh((b1 + b2) * 2.5), 140, 2600)) * v

sfxb = np.zeros((N, 2))
for e in E['ev']:
    ty, t0, v = e['type'], e['t'], float(e.get('v', 1.0))
    if ty == 'whoosh': x = whoosh(e.get('d', 0.45), v)
    elif ty == 'charge': x = whoosh(1.0, v)
    elif ty == 'impact': x = norm(thump(1.0, 48)) * v
    elif ty == 'buzz': x = buzz_declined(v)
    elif ty == 'tapestop': x = bp(noise(0.9), 800, 5000) * np.linspace(0.5, 0.0, int(0.9 * SR))
    else: continue
    add(sfxb, x, t0, 0.75, 0.0)

vob = np.zeros((N, 2))
for vinfo in VO:
    y, sr = sf.read(os.path.join(HERE, 'voices', f"{vinfo['id']}.wav"))
    if sr != SR:
        import soxr; y = soxr.resample(y, sr, SR, quality='HQ')
    y = y / (np.abs(y).max() + 1e-9)
    y = limit(y, 0.5, 0.005) / 0.5
    y = compress(y, 0.3, 3.0)
    if vinfo['who'] == 'BOT':
        y = radio(y) * 0.92
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * 0.14
    add(vob, y, vinfo['t'], 1.0, 0.0)

act = (np.abs(vob).max(1) > 0.012).astype(float)
duck = 1.0 - 0.68 * np.clip(uniform_filter1d(maximum_filter1d(act, int(0.3 * SR)), int(0.24 * SR)), 0.0, 1.0)
mix = mus * 0.82 * duck[:, None] + amb * 0.42 + sfxb * 0.8 + vob * 1.85
mix *= 0.96 / np.percentile(np.abs(mix), 99.98)
for c in range(2): mix[:, c] = limit(mix[:, c], 0.95)
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
print(f"short01 mix.wav written ({len(mix)/SR:.2f}s)")
