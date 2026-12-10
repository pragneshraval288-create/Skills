"""
Step 2: Generate scene list JSON from the script.
Usage: python step2_scenes.py --project <slug>

Creates scenes.json with scene breakdown.
You can also manually edit scenes.json after generation.
"""

import argparse
import json
import os
import sys
import math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project, EFFECTS


def split_script_into_scenes(script_text: str, scene_count: int, motion_count: int, fmt: str) -> list:
    """
    Split script into scenes based on paragraph breaks and word count targets.
    
    For LONG: distributes narration across scenes with ~20-30 sec each.
    For SHORT: each scene = 5 sec = ~12-13 words.
    """
    # Clean and split into sentences
    paragraphs = [p.strip() for p in script_text.split("\n") if p.strip()]
    all_sentences = []
    for para in paragraphs:
        # Split on sentence-ending punctuation
        import re
        sentences = re.split(r'(?<=[.!?])\s+', para)
        all_sentences.extend([s.strip() for s in sentences if s.strip()])
    
    total_words = sum(len(s.split()) for s in all_sentences)
    words_per_scene = total_words / scene_count
    
    scenes = []
    current_scene_sentences = []
    current_word_count = 0
    scene_num = 1
    
    # Motion scenes: hook (1), biggest visual (mid), twist (~60-70%), ending (last)
    # Plus 2-4 more spread evenly
    motion_indices = set()
    if fmt == "long":
        # Always: first, last
        motion_indices.add(1)
        motion_indices.add(scene_count)
        # Twist at ~65%
        twist_scene = max(2, round(scene_count * 0.65))
        motion_indices.add(twist_scene)
        # Biggest visual at ~35%
        big_scene = max(2, round(scene_count * 0.35))
        motion_indices.add(big_scene)
        # Fill remaining evenly
        remaining = motion_count - len(motion_indices)
        if remaining > 0:
            gap = scene_count / (remaining + 1)
            for i in range(1, remaining + 1):
                candidate = round(gap * i)
                if candidate not in motion_indices and 1 <= candidate <= scene_count:
                    motion_indices.add(candidate)
    else:
        # Shorts: all scenes are motion
        motion_indices = set(range(1, scene_count + 1))
    
    effect_cycle = iter(EFFECTS * (scene_count // len(EFFECTS) + 1))
    
    for sentence in all_sentences:
        s_words = len(sentence.split())
        current_scene_sentences.append(sentence)
        current_word_count += s_words
        
        # Check if we should close this scene
        if current_word_count >= words_per_scene and scene_num < scene_count:
            scene_type = "MOTION" if scene_num in motion_indices else "STILL"
            effect = next(effect_cycle)
            
            scenes.append({
                "scene": scene_num,
                "narration": " ".join(current_scene_sentences),
                "word_count": current_word_count,
                "type": scene_type,
                "effect": effect,
                "image_file": f"scene_{scene_num:02d}.jpg",
                "clip_file": f"clip_{scene_num:02d}.mp4",
                "description": "",  # To be filled by user or AI
            })
            
            current_scene_sentences = []
            current_word_count = 0
            scene_num += 1
    
    # Last scene gets remaining text
    if current_scene_sentences:
        scene_type = "MOTION" if scene_num in motion_indices else "STILL"
        effect = next(effect_cycle)
        scenes.append({
            "scene": scene_num,
            "narration": " ".join(current_scene_sentences),
            "word_count": current_word_count,
            "type": scene_type,
            "effect": effect,
            "image_file": f"scene_{scene_num:02d}.jpg",
            "clip_file": f"clip_{scene_num:02d}.mp4",
            "description": "",
        })
    
    return scenes


def main():
    parser = argparse.ArgumentParser(description="Generate scene list")
    parser.add_argument("--project", required=True, help="Project slug")
    args = parser.parse_args()
    
    cfg = load_project(args.project)
    script_path = os.path.join(cfg["project_dir"], "script.txt")
    scenes_path = os.path.join(cfg["project_dir"], "scenes.json")
    
    if not os.path.exists(script_path):
        print("❌ No script.txt found. Run step1_script.py first.")
        sys.exit(1)
    
    with open(script_path, "r", encoding="utf-8") as f:
        script_text = f.read()
    
    scenes = split_script_into_scenes(
        script_text,
        cfg["scene_count"],
        cfg["motion_clip_count"],
        cfg["format"]
    )
    
    with open(scenes_path, "w", encoding="utf-8") as f:
        json.dump(scenes, f, indent=2, ensure_ascii=False)
    
    motion = sum(1 for s in scenes if s["type"] == "MOTION")
    still = sum(1 for s in scenes if s["type"] == "STILL")
    
    print(f"✅ Scene list saved: {scenes_path}")
    print(f"   Total scenes: {len(scenes)}")
    print(f"   Motion: {motion} | Still: {still}")
    print(f"\n📝 Edit scenes.json to add 'description' for each scene,")
    print(f"   or run step3_prompts.py to auto-generate image prompts.")
    
    cfg["status"]["scenes"] = True
    save_project(cfg)


if __name__ == "__main__":
    main()
