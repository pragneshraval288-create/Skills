"""
Step 5: Assemble clips into parts and full silent video.
Usage: python step5_assemble.py --project <slug>

Creates:
  - part1.mp4, part2.mp4, part3.mp4
  - full_silent.mp4
"""

import argparse
import json
import os
import subprocess
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project


def concat_clips(clip_paths: list, output_path: str, cwd: str) -> bool:
    """Concatenate clips using FFmpeg concat demuxer."""
    list_path = output_path + ".list.txt"
    
    with open(list_path, "w", encoding="utf-8") as f:
        for clip in clip_paths:
            # Use forward slashes for FFmpeg
            safe_path = clip.replace("\\", "/")
            f.write(f"file '{safe_path}'\n")
    
    cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", list_path,
        "-c", "copy",
        output_path
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True, cwd=cwd)
    
    # Cleanup list file
    try:
        os.remove(list_path)
    except OSError:
        pass
    
    return result.returncode == 0


def main():
    parser = argparse.ArgumentParser(description="Assemble clips into parts and full video")
    parser.add_argument("--project", required=True, help="Project slug")
    parser.add_argument("--parts", type=int, default=3, help="Number of parts (default: 3)")
    args = parser.parse_args()
    
    cfg = load_project(args.project)
    scenes_path = os.path.join(cfg["project_dir"], "scenes.json")
    clips_dir = os.path.join(cfg["project_dir"], "clips")
    videos_dir = os.path.join(cfg["project_dir"], "videos")
    os.makedirs(videos_dir, exist_ok=True)
    
    if not os.path.exists(scenes_path):
        print("❌ No scenes.json found. Run step2_scenes.py first.")
        sys.exit(1)
    
    with open(scenes_path, "r", encoding="utf-8") as f:
        scenes = json.load(f)
    
    # Collect all clip files that exist
    clip_files = []
    for scene in scenes:
        clip_path = os.path.join(clips_dir, scene["clip_file"])
        if os.path.exists(clip_path):
            clip_files.append(clip_path)
        else:
            print(f"   ⚠️  Missing clip: {scene['clip_file']} — skipping")
    
    if not clip_files:
        print("❌ No clips found. Run step4_render.py first.")
        sys.exit(1)
    
    num_parts = min(args.parts, len(clip_files))
    
    # Split clips into parts
    clips_per_part = len(clip_files) // num_parts
    extra = len(clip_files) % num_parts
    
    parts = []
    start = 0
    for p in range(num_parts):
        end = start + clips_per_part + (1 if p < extra else 0)
        parts.append(clip_files[start:end])
        start = end
    
    print(f"🎬 Assembling {len(clip_files)} clips into {num_parts} parts\n")
    
    part_files = []
    for i, part_clips in enumerate(parts, 1):
        part_path = os.path.join(videos_dir, f"part{i}.mp4")
        print(f"   Part {i}: {len(part_clips)} clips → part{i}.mp4...", end=" ")
        
        if concat_clips(part_clips, part_path, videos_dir):
            print("✅")
            part_files.append(part_path)
        else:
            print("❌")
    
    # Concatenate all parts into full silent video
    if part_files:
        full_path = os.path.join(videos_dir, "full_silent.mp4")
        print(f"\n   Full video: {len(part_files)} parts → full_silent.mp4...", end=" ")
        
        if concat_clips(part_files, full_path, videos_dir):
            print("✅")
            
            # Get duration
            probe = subprocess.run(
                ["ffmpeg", "-i", full_path],
                capture_output=True, text=True
            )
            import re
            dur_match = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", probe.stderr)
            if dur_match:
                h, m, s = dur_match.groups()
                total_sec = int(h) * 3600 + int(m) * 60 + float(s)
                print(f"\n   📏 Full video duration: {int(total_sec // 60)}m {total_sec % 60:.1f}s")
                print(f"   🎯 Target duration: {cfg['duration_seconds']}s ({cfg['duration_seconds']//60}m)")
        else:
            print("❌")
    
    cfg["status"]["assembled"] = True
    save_project(cfg)
    print("\n✅ Assembly complete!")


if __name__ == "__main__":
    main()
