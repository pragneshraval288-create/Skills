# -*- coding: utf-8 -*-
"""Midnight Cel Short 02 (9:16) — Mix reused from EP01 score + Kokoro WAVs"""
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

sc, _ = sf.read(os.path.join(EP01, 'music', 'score.wav'))
mus = np.zeros((N, 2))
# Verse groove 0..11.8s (Silence #1 at 11.8..15.6s! Then Warm Amber Truce 15.6..25.5s)
s_v = int(8.71 * SR)
l1 = int(11.8 * SR)
mus[:l1] = sc[s_v:s_v + l1]
s_w = int(54.19 * SR)
l2 = N - int(15.6 * SR)
mus[int(15.6 * SR):] = sc[s_w:s_w + l2] * 0.9

rain = hp(lp(noise(DUR), 6500), 320) * 0.14
amb = np.stack([rain, np.roll(rain, 4800)], axis=1)

def coin_clink(v=1.0):
    d = 0.7; tv = t_(d)
    ring = sum(a * np.sin(2 * np.pi * f * tv) * env_exp(d, tau) for f, a, tau in [(3420, 1.0, 0.22), (5180, 0.65, 0.16)])
    return norm(ring) * v

sfxb = np.zeros((N, 2))
for e in E['ev']:
    ty, t0, v = e['type'], e['t'], float(e.get('v', 1.0))
    if ty == 'step': x = norm(thump(0.7, 95)[:int(0.09 * SR)]) * v
    elif ty == 'drop': x = clack(1.3, v)
    elif ty == 'glint': x = ding(v * 0.5)[:int(0.6 * SR)]
    elif ty == 'coin': x = coin_clink(v)
    elif ty == 'ding': x = ding(v)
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
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * 0.14
    add(vob, y, vinfo['t'], 1.0, 0.0)

act = (np.abs(vob).max(1) > 0.012).astype(float)
duck = 1.0 - 0.68 * np.clip(uniform_filter1d(maximum_filter1d(act, int(0.3 * SR)), int(0.24 * SR)), 0.0, 1.0)
mix = mus * 0.85 * duck[:, None] + amb * 0.42 + sfxb * 0.8 + vob * 1.85
mix *= 0.96 / np.percentile(np.abs(mix), 99.98)
for c in range(2): mix[:, c] = limit(mix[:, c], 0.95)
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
print(f"short02 mix.wav written ({len(mix)/SR:.2f}s)")
