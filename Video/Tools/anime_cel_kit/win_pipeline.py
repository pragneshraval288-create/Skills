"""Midnight Cel — Windows Production Runner
Usage:
  python win_pipeline.py sync <film_dir>
  python win_pipeline.py tts  <film_dir>
  python win_pipeline.py lip  <film_dir>
  python win_pipeline.py srt  <film_dir> <out_srt>
"""
import sys, os, shutil, json, subprocess, numpy as np, soundfile as sf

KIT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(KIT_DIR, '..', 'lemo-opuscar'))
VENV_PY = os.path.join(ROOT_DIR, '.venv', 'Scripts', 'python.exe')
CORE_TTS = os.path.join(ROOT_DIR, 'core', 'tts', 'tts.py')
CORE_ASR = os.path.join(ROOT_DIR, 'core', 'tts', 'asr_check.py')
CORE_SRT = os.path.join(ROOT_DIR, 'core', 'render', 'srt.py')

KIT_JS = ['cel.js', 'fx.js', 'pal_midnight.js', 'cast_rigs.js', 'hud_subs.js', 'test_sheet.js']

def cmd_sync(film_dir):
    kit_dst = os.path.join(film_dir, 'kit')
    fonts_dst = os.path.join(film_dir, 'fonts')
    os.makedirs(kit_dst, exist_ok=True)
    os.makedirs(fonts_dst, exist_ok=True)
    for fn in KIT_JS:
        shutil.copy2(os.path.join(KIT_DIR, fn), os.path.join(kit_dst, fn))
    fonts_src = os.path.join(KIT_DIR, 'fonts')
    for fn in os.listdir(fonts_src):
        shutil.copy2(os.path.join(fonts_src, fn), os.path.join(fonts_dst, fn))
    print(f'synced kit ({len(KIT_JS)} modules) + fonts -> {film_dir}')

def cmd_lip(film_dir, fps=24):
    voices_dir = os.path.join(film_dir, 'voices')
    lines_path = os.path.join(film_dir, 'lines.json')
    lines = json.load(open(lines_path, encoding='utf-8'))
    out = {}
    for L in lines:
        wav_path = os.path.join(voices_dir, f"{L['id']}.wav")
        if not os.path.exists(wav_path):
            continue
        y, sr = sf.read(wav_path)
        if y.ndim > 1:
            y = y.mean(axis=1)
        hop = max(1, int(round(sr / fps)))
        env = []
        mx = max(1e-6, float(np.percentile(np.abs(y), 98)))
        for i in range(0, len(y), hop):
            seg = y[i:i + hop]
            rms = float(np.sqrt(np.mean(seg * seg)))
            env.append(round(min(1.0, (rms / mx) * 1.45), 3))
        out[L['id']] = env
    dst = os.path.join(voices_dir, 'lip_env.json')
    json.dump(out, open(dst, 'w', encoding='utf-8'))
    print(f'wrote lip_env.json ({len(out)} tracks) -> {dst}')

def cmd_tts(film_dir):
    lines = os.path.join(film_dir, 'lines.json')
    voices = os.path.join(film_dir, 'voices')
    subprocess.check_call([VENV_PY, CORE_TTS, lines, voices])
    cmd_lip(film_dir)
    subprocess.check_call([VENV_PY, CORE_ASR, lines, voices, '--lang', 'en'])

def cmd_srt(film_dir, out_srt):
    cues_json = os.path.join(film_dir, 'sub_cues.json')
    subprocess.check_call([VENV_PY, CORE_SRT, cues_json, out_srt])

if __name__ == '__main__':
    cmd = sys.argv[1]
    film = sys.argv[2]
    if cmd == 'sync':
        cmd_sync(film)
    elif cmd == 'tts':
        cmd_tts(film)
    elif cmd == 'lip':
        cmd_lip(film)
    elif cmd == 'srt':
        cmd_srt(film, sys.argv[3])
    else:
        raise SystemExit(f'unknown command: {cmd}')
