"""
What If Video Engine — Master Orchestrator
==========================================
Usage:
    python engine.py new "What If the Sun Disappeared"
    python engine.py status <slug>
    python engine.py list
    python engine.py run <slug> [--from <step>] [--to <step>]
    python engine.py render <slug>
    python engine.py assemble <slug>
    python engine.py voiceover <slug>
    python engine.py final <slug>
"""

import argparse
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import (
    create_project, load_project, save_project, list_projects,
    calculate_timing, PROJECTS_DIR
)


def cmd_new(args):
    """Create a new video project."""
    title = args.title
    
    # Ask for format
    if not args.format:
        print("\n📐 Format:")
        print("  1. LONG — 16:9 landscape, for YouTube")
        print("  2. SHORT — 9:16 vertical, for Shorts/TikTok/Reels")
        choice = input("\nReply with 1 or 2: ").strip()
        fmt = "long" if choice == "1" else "short"
    else:
        fmt = args.format.lower()
    
    # Ask for duration
    if not args.duration:
        if fmt == "long":
            print("\n⏱️ How long?")
            print("  Choose: 6 minutes, 8 minutes, or 10 minutes")
            print("  Or type any custom length in minutes.")
            dur = input("\nDuration: ").strip().replace(" minutes", "").replace("m", "")
        else:
            print("\n⏱️ How long?")
            print("  Choose: 15 seconds, 30 seconds, 45 seconds, or 60 seconds")
            print("  Or type any custom duration in seconds.")
            dur = input("\nDuration: ").strip().replace(" seconds", "").replace("s", "")
    else:
        dur = args.duration
    
    cfg = create_project(title, fmt, dur)
    timing = calculate_timing(fmt, dur)
    
    print(f"\n{'='*50}")
    print(f"📋 Project: {cfg['title']}")
    print(f"   Slug: {cfg['slug']}")
    print(f"   Format: {cfg['format'].upper()} ({cfg['aspect']})")
    print(f"   Duration: {cfg['duration_seconds']}s ({cfg.get('duration_minutes', cfg['duration_seconds']//60)}m)")
    print(f"   Target words: {cfg['word_count']}")
    print(f"   Scenes: {cfg['scene_count']}")
    print(f"   Motion clips: {cfg['motion_clip_count']}")
    print(f"   Still scenes: {cfg['still_count']}")
    print(f"   Clip duration: {cfg['clip_duration']}s each")
    print(f"\n📁 Project folder: {cfg['project_dir']}")
    print(f"\n🚀 Next steps:")
    print(f"   1. Write/paste your script:  python step1_script.py --project {cfg['slug']}")
    print(f"   2. Generate scene list:      python step2_scenes.py --project {cfg['slug']}")
    print(f"   3. Generate prompts:         python step3_prompts.py --project {cfg['slug']}")
    print(f"   4. Add images to:            {os.path.join(cfg['project_dir'], 'images')}")
    print(f"   5. Render clips:             python step4_render.py --project {cfg['slug']}")
    print(f"   6. Assemble video:           python step5_assemble.py --project {cfg['slug']}")
    print(f"   7. Generate voiceover:       python step6_voiceover.py --project {cfg['slug']}")
    print(f"   8. Create final video:       python step7_final.py --project {cfg['slug']}")
    print(f"   9. Thumbnail & metadata:     python step8_thumbnail.py --project {cfg['slug']}")


def cmd_list(args):
    """List all projects."""
    projects = list_projects()
    if not projects:
        print("📂 No projects yet. Create one with: python engine.py new \"What If ...\"")
        return
    
    print(f"\n📂 {len(projects)} project(s):\n")
    for p in projects:
        status = p["status"]
        steps_done = sum(1 for v in status.values() if v)
        total_steps = len(status)
        bar = "█" * steps_done + "░" * (total_steps - steps_done)
        
        dur = p["duration"]
        dur_str = f"{dur//60}m" if dur >= 60 else f"{dur}s"
        
        print(f"  {p['slug']:40s} {p['format'].upper():5s} {dur_str:5s} [{bar}] {steps_done}/{total_steps}")


def cmd_status(args):
    """Show project status."""
    cfg = load_project(args.project)
    
    print(f"\n📋 {cfg['title']}")
    print(f"   Format: {cfg['format'].upper()} ({cfg.get('aspect', '')})")
    print(f"   Duration: {cfg['duration_seconds']}s")
    print(f"\n   Status:")
    
    step_labels = {
        "script": "📝 Script",
        "scenes": "🎬 Scenes",
        "prompts": "🖼️ Prompts",
        "images": "🎨 Images",
        "clips_rendered": "🔄 Clips rendered",
        "assembled": "📦 Assembled",
        "voiceover": "🎤 Voiceover",
        "final": "✅ Final video",
        "thumbnail": "🖼️ Thumbnail",
    }
    
    for key, label in step_labels.items():
        done = cfg.get("status", {}).get(key, False)
        icon = "✅" if done else "⬜"
        print(f"     {icon} {label}")
    
    # Check for files
    print(f"\n   📁 Files:")
    project_dir = cfg["project_dir"]
    files_to_check = [
        ("script.txt", "Script"),
        ("scenes.json", "Scene list"),
        ("prompts.md", "Prompts"),
        ("voiceover.mp3", "Voiceover"),
        ("thumbnail_prompt.md", "Thumbnail prompt"),
    ]
    for fname, label in files_to_check:
        fpath = os.path.join(project_dir, fname)
        exists = os.path.exists(fpath)
        icon = "📄" if exists else "  "
        size = f"({os.path.getsize(fpath) // 1024}KB)" if exists else ""
        print(f"     {icon} {label}: {fname} {size}")
    
    # Count images and clips
    images_dir = os.path.join(project_dir, "images")
    clips_dir = os.path.join(project_dir, "clips")
    videos_dir = os.path.join(project_dir, "videos")
    
    img_count = len([f for f in os.listdir(images_dir) if f.endswith(('.jpg', '.png', '.webp'))]) if os.path.exists(images_dir) else 0
    clip_count = len([f for f in os.listdir(clips_dir) if f.endswith('.mp4')]) if os.path.exists(clips_dir) else 0
    vid_count = len([f for f in os.listdir(videos_dir) if f.endswith('.mp4')]) if os.path.exists(videos_dir) else 0
    
    print(f"     🖼️ Images: {img_count}/{cfg['scene_count']}")
    print(f"     🎬 Clips: {clip_count}/{cfg['scene_count']}")
    print(f"     📹 Videos: {vid_count}")


def main():
    parser = argparse.ArgumentParser(
        description="What If Video Engine — Production Pipeline",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python engine.py new "What If the Sun Disappeared"
  python engine.py new "What If Gravity Doubled" --format long --duration 8
  python engine.py list
  python engine.py status sun-disappeared
        """
    )
    
    subparsers = parser.add_subparsers(dest="command", help="Command")
    
    # new
    p_new = subparsers.add_parser("new", help="Create a new video project")
    p_new.add_argument("title", help="Video title (e.g. 'What If the Sun Disappeared')")
    p_new.add_argument("--format", choices=["long", "short"], help="Video format")
    p_new.add_argument("--duration", help="Duration (minutes for long, seconds for short)")
    
    # list
    subparsers.add_parser("list", help="List all projects")
    
    # status
    p_status = subparsers.add_parser("status", help="Show project status")
    p_status.add_argument("project", help="Project slug")
    
    args = parser.parse_args()
    
    if args.command == "new":
        cmd_new(args)
    elif args.command == "list":
        cmd_list(args)
    elif args.command == "status":
        cmd_status(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
