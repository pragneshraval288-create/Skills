"""
Step 6: Generate TTS voiceover using edge-tts.
Usage: python step6_voiceover.py --project <slug> [--voice <voice>] [--rate <rate>]

Generates voiceover.mp3 from script.txt.
"""

import argparse
import asyncio
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project

# Import edge_tts
try:
    import edge_tts
except ImportError:
    print("❌ edge-tts not installed. Run: pip install edge-tts")
    sys.exit(1)


async def generate_voiceover(text: str, output_path: str, voice: str, rate: str):
    """Generate voiceover audio using edge-tts."""
    print(f"   🎙️ Voice: {voice}")
    print(f"   ⏱️ Rate: {rate}")
    print(f"   📝 Words: {len(text.split())}")
    print(f"   Generating...", end=" ")
    
    communicate = edge_tts.Communicate(text, voice, rate=rate)
    await communicate.save(output_path)
    print("✅")


def main():
    parser = argparse.ArgumentParser(description="Generate TTS voiceover")
    parser.add_argument("--project", required=True, help="Project slug")
    parser.add_argument("--voice", help="TTS voice (default: from config)")
    parser.add_argument("--rate", help="TTS rate (default: from config)")
    parser.add_argument("--list-voices", action="store_true", help="List available voices")
    args = parser.parse_args()
    
    if args.list_voices:
        async def show_voices():
            voices = await edge_tts.list_voices()
            en_voices = [v for v in voices if v["Locale"].startswith("en-")]
            print("Available English voices:\n")
            for v in en_voices:
                gender = v.get("Gender", "")
                print(f"  {v['ShortName']:35s} {gender:8s} {v.get('FriendlyName', '')}")
        asyncio.run(show_voices())
        return
    
    cfg = load_project(args.project)
    script_path = os.path.join(cfg["project_dir"], "script.txt")
    audio_path = os.path.join(cfg["project_dir"], "voiceover.mp3")
    
    if not os.path.exists(script_path):
        print("❌ No script.txt found. Run step1_script.py first.")
        sys.exit(1)
    
    with open(script_path, "r", encoding="utf-8") as f:
        script_text = f.read().strip()
    
    voice = args.voice or cfg.get("tts_voice", "en-US-AndrewNeural")
    rate = args.rate or cfg.get("tts_rate", "-4%")
    
    print(f"🎤 Generating voiceover for '{cfg['title']}'\n")
    asyncio.run(generate_voiceover(script_text, audio_path, voice, rate))
    
    # Get audio duration
    import subprocess
    probe = subprocess.run(
        ["ffmpeg", "-i", audio_path],
        capture_output=True, text=True
    )
    import re
    dur_match = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", probe.stderr)
    if dur_match:
        h, m, s = dur_match.groups()
        total_sec = int(h) * 3600 + int(m) * 60 + float(s)
        print(f"\n   📏 Audio duration: {int(total_sec // 60)}m {total_sec % 60:.1f}s")
        print(f"   🎯 Target: {cfg['duration_seconds']}s ({cfg['duration_seconds']//60}m)")
        
        diff = abs(total_sec - cfg["duration_seconds"])
        if diff > 30:
            print(f"   ⚠️  Audio differs from target by {diff:.0f}s — consider adjusting script length or rate")
    
    print(f"\n   💾 Saved: {audio_path}")
    
    cfg["status"]["voiceover"] = True
    save_project(cfg)


if __name__ == "__main__":
    main()
