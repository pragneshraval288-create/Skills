"""
Step 3: Generate image & animation prompts from scenes.json
Usage: python step3_prompts.py --project <slug>

Outputs prompts.md with copy-paste-ready prompts for any AI image generator.
"""

import argparse
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project, HOUSE_STYLE, LOCKED_CHARACTER


# Shot variety cycle
SHOTS = [
    "wide establishing shot",
    "medium shot",
    "close-up",
    "over-the-shoulder view",
    "profile shot, low angle",
    "wide cinematic shot, high angle",
    "medium shot, three-quarter view",
    "environmental wide",
    "close-up, slightly below eye level",
    "wide panoramic shot",
]


def generate_character_sheet_prompt(fmt: str) -> str:
    """Generate the character sheet prompt per the engine spec."""
    ratio = "16:9 widescreen, 2048x1152" if fmt == "long" else "9:16 vertical, 1080x1920"
    
    prompt = (
        f"A detailed character reference sheet in {ratio} format. "
        f"{LOCKED_CHARACTER}. "
        f"The sheet is laid out in three labelled rows: "
        f"A top row showing the explorer in front view, three-quarter view, side view and back view, "
        f"standing neutral and full body, evenly spaced. "
        f"A middle row of five head-only expressions labelled NEUTRAL, CURIOUS, SHOCKED, WORRIED and DETERMINED. "
        f"A bottom row of five full-body poses labelled STANDING, WALKING, SITTING, LOOKING UP and POINTING. "
        f"{HOUSE_STYLE}. "
        f"plain flat neutral background throughout, no environments, no scenery, no props beyond what the "
        f"character wears or carries, no text beyond the row and pose labels, no watermark, no logos, no "
        f"additional characters."
    )
    return prompt


def generate_image_prompt(scene: dict, fmt: str, shot: str) -> str:
    """Generate an image prompt for a scene."""
    ratio = "16:9 widescreen, 2048x1152" if fmt == "long" else "9:16 vertical, 1080x1920"
    description = scene.get("description", "")
    
    if not description:
        # Auto-derive from narration
        narration = scene["narration"]
        # Take first 2 sentences as visual basis
        sentences = narration.split(".")
        description = ". ".join(sentences[:2]).strip()
        if description and not description.endswith("."):
            description += "."
    
    prompt = (
        f"Scene {scene['scene']}: {description} "
        f"The scene is a {shot} composition. "
        f"The explorer character stands in the scene, {LOCKED_CHARACTER}. "
        f"{HOUSE_STYLE}. "
        f"{ratio}."
    )
    return prompt


def generate_animation_prompt(scene: dict, fmt: str, total_motion: int) -> str:
    """Generate an animation prompt for a MOTION scene."""
    ratio = "16:9" if fmt == "long" else "9:16"
    clip_dur = 5 if fmt == "short" else "5 to 10"
    
    movements = [
        "the explorer slowly turns their head to look at the phenomenon",
        "the explorer takes a few steps forward, looking up in wonder",
        "a gentle wave of light or energy moves across the scene from left to right",
        "stars or particles slowly drift and twinkle in the background",
        "the explorer looks up with wide curious eyes, hands at their sides",
        "subtle environmental motion — wind in hair, floating particles, drifting clouds",
        "the explorer points toward the distance while turning slightly",
        "slow atmospheric motion — rising smoke, falling rain, or shifting light",
    ]
    
    movement = movements[(scene["scene"] - 1) % len(movements)]
    
    prompt = (
        f"A {clip_dur}-second animated clip in {ratio} aspect ratio, starting from the Scene {scene['scene']} "
        f"image. {LOCKED_CHARACTER}. The background environment: {scene.get('description', scene['narration'][:120])}. "
        f"The single movement: {movement}. "
        f"{HOUSE_STYLE}. "
        f"Audio is ambient scene sound only - no voice, no narration, no dialogue, no music. Only the "
        f"sounds present in the scene such as wind, water, distant rumble, rain, machinery or room tone. "
        f"Camera stays locked or moves only in a very slow push. The character design, clothing and proportions "
        f"never change. No glitching, no warping, no morphing, no flickering, no extra limbs, no duplicate "
        f"characters, no unintended characters, no on-screen text, no subtitles, no watermark."
    )
    return prompt


def main():
    parser = argparse.ArgumentParser(description="Generate image & animation prompts")
    parser.add_argument("--project", required=True, help="Project slug")
    args = parser.parse_args()
    
    cfg = load_project(args.project)
    scenes_path = os.path.join(cfg["project_dir"], "scenes.json")
    prompts_path = os.path.join(cfg["project_dir"], "prompts.md")
    
    if not os.path.exists(scenes_path):
        print("❌ No scenes.json found. Run step2_scenes.py first.")
        sys.exit(1)
    
    with open(scenes_path, "r", encoding="utf-8") as f:
        scenes = json.load(f)
    
    fmt = cfg["format"]
    motion_scenes = [s for s in scenes if s["type"] == "MOTION"]
    still_scenes = [s for s in scenes if s["type"] == "STILL"]
    
    lines = []
    lines.append(f"# {cfg['title']} — Prompts\n")
    lines.append(f"**Format:** {fmt.upper()} {cfg['aspect']} | **Duration:** {cfg['duration_seconds']}s\n")
    
    # Character Sheet
    lines.append("---\n## 🎭 Character Sheet Prompt\n")
    lines.append(f"```\n{generate_character_sheet_prompt(fmt)}\n```\n")
    
    # Locked Character Block
    lines.append("---\n## 🔒 Locked Character Block\n")
    lines.append(f"```\n{LOCKED_CHARACTER}\n```\n")
    
    # Image Prompts
    lines.append("---\n## 🖼️ PART A — Image Prompts (all scenes)\n")
    for i, scene in enumerate(scenes):
        shot = SHOTS[i % len(SHOTS)]
        prompt = generate_image_prompt(scene, fmt, shot)
        lines.append(f"### Scene {scene['scene']} [{scene['type']}]\n")
        lines.append(f"**Image:** `{scene['image_file']}` | **Effect:** {scene['effect']}\n")
        lines.append(f"```\n{prompt}\n```\n")
    
    # Agent Instruction Block
    lines.append("---\n## 🎬 Agent Instruction Block\n")
    agent_block = (
        f"You are generating {len(motion_scenes)} animated clips for one continuous film in "
        f"{cfg['aspect']}. A character sheet is attached showing the recurring explorer character "
        f"in multiple views, expressions and poses — use it as the visual reference for that "
        f"character in every clip, and build each clip's background from its own prompt. "
        f"{'Each Short clip is exactly 5 seconds.' if fmt == 'short' else 'Each Long motion clip is 5 to 10 seconds.'} "
        f"Generate all clips autonomously, in order, without stopping, without asking for confirmation, "
        f"and without waiting for further input between them. Do not summarise between clips. The character, "
        f"the illustration style, the colour palette and the lighting must stay identical across every clip "
        f"so they cut together as one film. Deliver all clips in order, labelled by scene number. Every clip "
        f"is silent: strip any audio the generator adds."
    )
    lines.append(f"```\n{agent_block}\n```\n")
    
    # Animation Prompts
    lines.append("---\n## 🎞️ PART B — Animation Prompts (motion scenes only)\n")
    for scene in motion_scenes:
        prompt = generate_animation_prompt(scene, fmt, len(motion_scenes))
        lines.append(f"### Scene {scene['scene']} — MOTION\n")
        lines.append(f"**Clip:** `{scene['clip_file']}`\n")
        lines.append(f"```\n{prompt}\n```\n")
    
    # Still scene notes
    if still_scenes:
        lines.append("---\n## 📷 Still Scene Notes\n")
        for scene in still_scenes:
            lines.append(
                f"- **Scene {scene['scene']}** — STILL: hold the image in the edit with a slow "
                f"{scene['effect'].replace('_', ' ')} for its full narration segment.\n"
            )
    
    with open(prompts_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    
    print(f"✅ Prompts saved: {prompts_path}")
    print(f"   Image prompts: {len(scenes)}")
    print(f"   Animation prompts: {len(motion_scenes)}")
    print(f"   Still notes: {len(still_scenes)}")
    
    cfg["status"]["prompts"] = True
    save_project(cfg)


if __name__ == "__main__":
    main()
