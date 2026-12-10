"""
Step 7: Mux voiceover audio into final video.
Usage: python step7_final.py --project <slug>

Creates final.mp4 = full_silent.mp4 + voiceover.mp3
"""

import argparse
import os
import re
import subprocess
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project


def get_media_duration(filepath: str) -> float:
    """Get duration in seconds using ffmpeg."""
    result = subprocess.run(
        ["ffmpeg", "-i", filepath],
        capture_output=True, text=True
    )
    match = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", result.stderr)
    if match:
        h, m, s = match.groups()
        return int(h) * 3600 + int(m) * 60 + float(s)
    return 0


def main():
    parser = argparse.ArgumentParser(description="Create final video with voiceover")
    parser.add_argument("--project", required=True, help="Project slug")
    parser.add_argument("--no-shortest", action="store_true",
                        help="Don't use -shortest (keep full audio even if video is shorter)")
    args = parser.parse_args()
    
    cfg = load_project(args.project)
    videos_dir = os.path.join(cfg["project_dir"], "videos")
    video_path = os.path.join(videos_dir, "full_silent.mp4")
    audio_path = os.path.join(cfg["project_dir"], "voiceover.mp3")
    final_path = os.path.join(videos_dir, "final.mp4")
    
    if not os.path.exists(video_path):
        print("❌ No full_silent.mp4 found. Run step5_assemble.py first.")
        sys.exit(1)
    
    if not os.path.exists(audio_path):
        print("❌ No voiceover.mp3 found. Run step6_voiceover.py first.")
        sys.exit(1)
    
    vid_dur = get_media_duration(video_path)
    aud_dur = get_media_duration(audio_path)
    
    print(f"🎬 Creating final video for '{cfg['title']}'\n")
    print(f"   🎥 Video: {vid_dur:.1f}s ({vid_dur/60:.1f}m)")
    print(f"   🎤 Audio: {aud_dur:.1f}s ({aud_dur/60:.1f}m)")
    
    diff = abs(vid_dur - aud_dur)
    if diff > 10:
        print(f"   ⚠️  Video/audio differ by {diff:.1f}s — using -shortest to match")
    
    cmd = [
        "ffmpeg", "-y",
        "-i", video_path,
        "-i", audio_path,
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
    ]
    
    if not args.no_shortest:
        cmd.append("-shortest")
    
    cmd.append(final_path)
    
    print(f"\n   Muxing...", end=" ")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode == 0:
        final_dur = get_media_duration(final_path)
        file_size_mb = os.path.getsize(final_path) / (1024 * 1024)
        
        print("✅")
        print(f"\n   📏 Final duration: {final_dur:.1f}s ({final_dur/60:.1f}m)")
        print(f"   📦 File size: {file_size_mb:.1f} MB")
        print(f"   💾 Saved: {final_path}")
        
        cfg["status"]["final"] = True
        save_project(cfg)
    else:
        print("❌")
        print(f"   Error: {result.stderr[:300]}")


if __name__ == "__main__":
    main()
