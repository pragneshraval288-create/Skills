"""
What If Video Engine — Central Configuration
Every project reads and writes this config.
"""

import json
import os
import math
from datetime import datetime

# ─── Channel Constants ───────────────────────────────────────────────
CHANNEL_NAME = "What If Animated Studio"
WORDS_PER_MINUTE = 150  # narration pacing

HOUSE_STYLE = (
    "Clean modern 2D animated illustration, bold shapes, deep navy blue and "
    "orange colour palette, cinematic lighting, soft glow on stars and planets, "
    "educational What If animation style, high detail background, no text, no "
    "words, no watermark, no logo"
)

LOCKED_CHARACTER = (
    "the same young explorer character in every scene: orange hoodie, small "
    "backpack, round face, big curious eyes, short dark hair, always the same "
    "face, same clothes and same proportions, never change his design"
)

# ─── Video Specs ─────────────────────────────────────────────────────
LONG_SPECS = {
    "aspect": "16:9",
    "image_res": "2048x1152",
    "video_res": (1920, 1080),
    "fps": 30,
}

SHORT_SPECS = {
    "aspect": "9:16",
    "image_res": "1080x1920",
    "video_res": (1080, 1920),
    "fps": 30,
}

# ─── TTS Voice ───────────────────────────────────────────────────────
TTS_VOICE = "en-US-AndrewNeural"
TTS_RATE = "-4%"

# ─── Paths ───────────────────────────────────────────────────────────
ENGINE_ROOT = os.path.dirname(os.path.abspath(__file__))
PROJECTS_DIR = os.path.join(ENGINE_ROOT, "projects")
WATERMARK_PATH = os.path.join(os.path.dirname(ENGINE_ROOT), "watermark.png")

# ─── Zoom/Pan Effect Presets ─────────────────────────────────────────
EFFECTS = ["zoom_in", "zoom_out", "pan_right", "pan_left"]

def get_effect_cycle():
    """Returns an infinite generator cycling through effects."""
    i = 0
    while True:
        yield EFFECTS[i % len(EFFECTS)]
        i += 1


# ─── Timing Calculator ──────────────────────────────────────────────
def calculate_timing(fmt: str, duration_input):
    """
    Calculate script words, scene count, and motion clip count.
    
    Args:
        fmt: "long" or "short"
        duration_input: minutes (long) or seconds (short)
    
    Returns:
        dict with keys: format, duration_seconds, word_count, scene_count,
                        motion_clip_count, still_count, clip_duration
    """
    if fmt == "long":
        duration_sec = int(duration_input) * 60
        word_count = int(duration_input) * WORDS_PER_MINUTE
        scene_count = int(duration_input) * 2
        # Allow up to 2 extra scenes
        if scene_count < 12:
            scene_count = 12
        motion_clips = 6 if int(duration_input) <= 8 else 8
        still_count = scene_count - motion_clips
        clip_duration = round(duration_sec / scene_count, 1)
        
        return {
            "format": "long",
            "aspect": "16:9",
            "duration_seconds": duration_sec,
            "duration_minutes": int(duration_input),
            "word_count": word_count,
            "scene_count": scene_count,
            "motion_clip_count": motion_clips,
            "still_count": still_count,
            "clip_duration": clip_duration,
            "image_res": LONG_SPECS["image_res"],
            "video_width": LONG_SPECS["video_res"][0],
            "video_height": LONG_SPECS["video_res"][1],
            "fps": LONG_SPECS["fps"],
        }
    
    else:  # short
        duration_sec = int(duration_input)
        word_count = int(duration_sec * WORDS_PER_MINUTE / 60)
        scene_count = math.ceil(duration_sec / 5)
        clip_dur = 5  # each short clip = 5 sec
        
        return {
            "format": "short",
            "aspect": "9:16",
            "duration_seconds": duration_sec,
            "word_count": word_count,
            "scene_count": scene_count,
            "motion_clip_count": scene_count,  # all scenes are motion in shorts
            "still_count": 0,
            "clip_duration": clip_dur,
            "image_res": SHORT_SPECS["image_res"],
            "video_width": SHORT_SPECS["video_res"][0],
            "video_height": SHORT_SPECS["video_res"][1],
            "fps": SHORT_SPECS["fps"],
        }


# ─── Project Config ─────────────────────────────────────────────────
def slugify(title: str) -> str:
    """Convert a title to a folder-safe slug."""
    slug = title.lower().strip()
    slug = slug.replace("what if ", "").replace("?", "")
    slug = "-".join(slug.split())
    # Limit length
    return slug[:60]


def create_project(title: str, fmt: str, duration_input) -> dict:
    """
    Create a new video project directory and config.
    
    Args:
        title: Video title (e.g. "What If the Sun Disappeared")
        fmt: "long" or "short"
        duration_input: minutes (long) or seconds (short)
    
    Returns:
        config dict
    """
    slug = slugify(title)
    project_dir = os.path.join(PROJECTS_DIR, slug)
    
    # Create directories
    for sub in ["images", "clips", "videos", "thumbnail"]:
        os.makedirs(os.path.join(project_dir, sub), exist_ok=True)
    
    timing = calculate_timing(fmt, duration_input)
    
    config = {
        "title": title,
        "slug": slug,
        "created": datetime.now().isoformat(),
        "project_dir": project_dir,
        **timing,
        "tts_voice": TTS_VOICE,
        "tts_rate": TTS_RATE,
        "house_style": HOUSE_STYLE,
        "locked_character": LOCKED_CHARACTER,
        "status": {
            "script": False,
            "scenes": False,
            "prompts": False,
            "images": False,
            "clips_rendered": False,
            "assembled": False,
            "voiceover": False,
            "final": False,
            "thumbnail": False,
        }
    }
    
    config_path = os.path.join(project_dir, "config.json")
    with open(config_path, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Project created: {project_dir}")
    return config


def load_project(slug: str) -> dict:
    """Load an existing project config."""
    config_path = os.path.join(PROJECTS_DIR, slug, "config.json")
    if not os.path.exists(config_path):
        raise FileNotFoundError(f"No project found: {slug}")
    with open(config_path, "r", encoding="utf-8") as f:
        return json.load(f)


def save_project(config: dict):
    """Save project config back to disk."""
    config_path = os.path.join(config["project_dir"], "config.json")
    with open(config_path, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2, ensure_ascii=False)


def list_projects() -> list:
    """List all existing projects."""
    if not os.path.exists(PROJECTS_DIR):
        return []
    projects = []
    for name in sorted(os.listdir(PROJECTS_DIR)):
        cfg_path = os.path.join(PROJECTS_DIR, name, "config.json")
        if os.path.exists(cfg_path):
            with open(cfg_path, "r", encoding="utf-8") as f:
                cfg = json.load(f)
            projects.append({
                "slug": name,
                "title": cfg.get("title", name),
                "format": cfg.get("format", "?"),
                "duration": cfg.get("duration_seconds", 0),
                "status": cfg.get("status", {}),
            })
    return projects
