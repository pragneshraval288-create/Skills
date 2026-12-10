"""
Step 1: Save voiceover script to project.
Usage: python step1_script.py --project <slug>
       Then paste/type the script, or pipe it in.
"""

import argparse
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project


def main():
    parser = argparse.ArgumentParser(description="Save voiceover script")
    parser.add_argument("--project", required=True, help="Project slug")
    parser.add_argument("--file", help="Path to script text file (optional)")
    args = parser.parse_args()
    
    cfg = load_project(args.project)
    script_path = os.path.join(cfg["project_dir"], "script.txt")
    
    if args.file:
        with open(args.file, "r", encoding="utf-8") as f:
            script_text = f.read()
    else:
        print("Paste your voiceover script below. Press Ctrl+Z then Enter (Windows) when done:")
        print("-" * 60)
        lines = []
        try:
            for line in sys.stdin:
                lines.append(line)
        except EOFError:
            pass
        script_text = "".join(lines)
    
    with open(script_path, "w", encoding="utf-8") as f:
        f.write(script_text.strip())
    
    word_count = len(script_text.split())
    est_duration = word_count / 150  # minutes at 150 wpm
    
    print(f"\n✅ Script saved: {script_path}")
    print(f"   Words: {word_count}")
    print(f"   Est. duration: {est_duration:.1f} minutes ({est_duration*60:.0f} seconds)")
    print(f"   Target: {cfg['word_count']} words / {cfg['duration_seconds']}s")
    
    if abs(word_count - cfg["word_count"]) > cfg["word_count"] * 0.15:
        print(f"   ⚠️  Word count differs by >15% from target!")
    
    cfg["status"]["script"] = True
    cfg["actual_word_count"] = word_count
    save_project(cfg)


if __name__ == "__main__":
    main()
