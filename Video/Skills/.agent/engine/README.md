# What If Video Engine 🎬

Automated production pipeline for **What If Animated Studio** YouTube channel.

## Pipeline Stages

```
Topic → Script → Scene List → Images → Motion Clips → Render → Assemble → Voiceover → Final
```

| # | Script | What it does |
|---|--------|-------------|
| 1 | `engine.py` | **Master orchestrator** — run this to go through the full pipeline interactively |
| 2 | `config.py` | Central project config — topic, format, duration, paths |
| 3 | `step1_script.py` | Saves voiceover script to `script.txt` |
| 4 | `step2_scenes.py` | Generates scene list JSON from the script |
| 5 | `step3_prompts.py` | Generates image & animation prompts |
| 6 | `step4_render.py` | Renders still images → animated clips (zoom/pan) via FFmpeg |
| 7 | `step5_assemble.py` | Assembles clips into parts + full silent video |
| 8 | `step6_voiceover.py` | Generates TTS voiceover via edge-tts |
| 9 | `step7_final.py` | Muxes voiceover + video into final MP4 |
| 10 | `step8_thumbnail.py` | Generates thumbnail prompt text |

## Quick Start

```bash
# 1. Create a new project
python engine.py new "What If the Sun Disappeared"

# 2. Or run individual steps
python step4_render.py --project sun-disappeared
python step5_assemble.py --project sun-disappeared
python step6_voiceover.py --project sun-disappeared
python step7_final.py --project sun-disappeared
```

## Project Structure

Each video gets its own folder under `projects/`:

```
projects/
  sun-disappeared/
    config.json          ← project settings
    script.txt           ← voiceover script
    scenes.json          ← scene breakdown
    prompts.md           ← image & animation prompts
    images/              ← scene artwork
    clips/               ← rendered clips
    videos/              ← assembled parts + final
    thumbnail/           ← thumbnail artwork
```

## Requirements

- Python 3.11+
- FFmpeg (installed ✅)
- edge-tts (installed ✅)
- Pillow (installed ✅)
