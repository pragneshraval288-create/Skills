"""
Step 4: Render still images → animated clips using FFmpeg zoom/pan effects.
Usage: python step4_render.py --project <slug> [--scene N] [--all]

Applies Ken Burns (zoom/pan) effects to scene images to create video clips.
"""

import argparse
import json
import os
import subprocess
import sys
import time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project


def build_zoompan_filter(effect: str, total_frames: int, width: int, height: int) -> str:
    """Build FFmpeg zoompan video filter string."""
    
    # Scale source image large enough for zoompan to work with
    scale = f"scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080"
    
    if effect == "zoom_in":
        zp = (
            f"zoompan=z='min(zoom+0.00015,1.18)':"
            f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            f"d={total_frames}:s={width}x{height}:fps=30"
        )
    elif effect == "zoom_out":
        zp = (
            f"zoompan=z='if(lte(zoom,1.0),1.18,max(1.001,zoom-0.00015))':"
            f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            f"d={total_frames}:s={width}x{height}:fps=30"
        )
    elif effect == "pan_right":
        zp = (
            f"zoompan=z=1.12:"
            f"x='if(lte(on,-1),(iw-iw/zoom)/2,x+0.5)':y='ih/2-(ih/zoom/2)':"
            f"d={total_frames}:s={width}x{height}:fps=30"
        )
    elif effect == "pan_left":
        zp = (
            f"zoompan=z=1.12:"
            f"x='if(lte(on,-1),(iw-iw/zoom)/2,x-0.5)':y='ih/2-(ih/zoom/2)':"
            f"d={total_frames}:s={width}x{height}:fps=30"
        )
    else:
        # Default: gentle zoom
        zp = (
            f"zoompan=z=1.1:"
            f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            f"d={total_frames}:s={width}x{height}:fps=30"
        )
    
    return f"{scale},{zp}"


def render_clip(image_path: str, output_path: str, effect: str,
                duration: float, width: int, height: int, fps: int = 30):
    """Render a single clip from a still image using FFmpeg."""
    
    total_frames = int(duration * fps)
    vf = build_zoompan_filter(effect, total_frames, width, height)
    
    cmd = [
        "ffmpeg", "-y",
        "-loop", "1",
        "-i", image_path,
        "-vf", vf,
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-t", str(duration),
        "-pix_fmt", "yuv420p",
        output_path
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    return result.returncode == 0, result.stderr


def main():
    parser = argparse.ArgumentParser(description="Render clips from scene images")
    parser.add_argument("--project", required=True, help="Project slug")
    parser.add_argument("--scene", type=int, help="Render only this scene number")
    parser.add_argument("--all", action="store_true", help="Render all scenes (including STILLs)")
    parser.add_argument("--duration", type=float, help="Override clip duration (seconds)")
    args = parser.parse_args()
    
    cfg = load_project(args.project)
    scenes_path = os.path.join(cfg["project_dir"], "scenes.json")
    images_dir = os.path.join(cfg["project_dir"], "images")
    clips_dir = os.path.join(cfg["project_dir"], "clips")
    
    if not os.path.exists(scenes_path):
        print("❌ No scenes.json found. Run step2_scenes.py first.")
        sys.exit(1)
    
    with open(scenes_path, "r", encoding="utf-8") as f:
        scenes = json.load(f)
    
    width = cfg["video_width"]
    height = cfg["video_height"]
    fps = cfg["fps"]
    default_dur = cfg["clip_duration"]
    
    # Filter scenes to render
    if args.scene:
        scenes = [s for s in scenes if s["scene"] == args.scene]
    elif not args.all:
        # By default, render all (both MOTION and STILL need clips for assembly)
        pass
    
    print(f"🎬 Rendering {len(scenes)} clips for '{cfg['title']}'")
    print(f"   Resolution: {width}x{height} @ {fps}fps")
    print(f"   Clip duration: {args.duration or default_dur}s per scene")
    print()
    
    t_start = time.time()
    success = 0
    failed = 0
    
    for scene in scenes:
        img_file = scene["image_file"]
        clip_file = scene["clip_file"]
        effect = scene["effect"]
        dur = args.duration or default_dur
        
        img_path = os.path.join(images_dir, img_file)
        clip_path = os.path.join(clips_dir, clip_file)
        
        if not os.path.exists(img_path):
            # Try alternate extensions
            for ext in [".png", ".jpg", ".jpeg", ".webp"]:
                alt = os.path.join(images_dir, os.path.splitext(img_file)[0] + ext)
                if os.path.exists(alt):
                    img_path = alt
                    break
            else:
                print(f"   ⏭️  Scene {scene['scene']}: image not found ({img_file}) — skipping")
                failed += 1
                continue
        
        print(f"   🔄 Scene {scene['scene']}: {img_file} → {clip_file} ({effect}, {dur}s)...", end=" ")
        ok, err = render_clip(img_path, clip_path, effect, dur, width, height, fps)
        
        if ok:
            print("✅")
            success += 1
        else:
            print("❌")
            print(f"      Error: {err[:200]}")
            failed += 1
    
    elapsed = time.time() - t_start
    print(f"\n{'='*50}")
    print(f"Done in {elapsed:.1f}s — ✅ {success} rendered, ❌ {failed} failed")
    
    if failed == 0:
        cfg["status"]["clips_rendered"] = True
        save_project(cfg)


if __name__ == "__main__":
    main()
