"""
Step 8: Generate thumbnail prompt and metadata.
Usage: python step8_thumbnail.py --project <slug>

Creates thumbnail_prompt.md with:
  - 16:9 thumbnail prompt
  - 5 title options
  - Description
  - Tags
"""

import argparse
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import load_project, save_project, HOUSE_STYLE


def main():
    parser = argparse.ArgumentParser(description="Generate thumbnail prompt & metadata")
    parser.add_argument("--project", required=True, help="Project slug")
    args = parser.parse_args()
    
    cfg = load_project(args.project)
    output_path = os.path.join(cfg["project_dir"], "thumbnail_prompt.md")
    
    # Read script for hook
    script_path = os.path.join(cfg["project_dir"], "script.txt")
    hook = ""
    if os.path.exists(script_path):
        with open(script_path, "r", encoding="utf-8") as f:
            lines = f.read().strip().split("\n")
            hook = lines[0] if lines else cfg["title"]
    else:
        hook = cfg["title"]
    
    # Extract a short headline from the title
    title = cfg["title"]
    # Remove "What If " prefix for headline
    headline_base = title.replace("What If ", "").replace("What if ", "").replace("?", "").strip()
    # Take first 2-4 words, make them caps
    headline_words = headline_base.split()[:4]
    headline = " ".join(headline_words).upper() + "!"
    
    lines = []
    lines.append(f"# {title} — Thumbnail & Metadata\n")
    
    lines.append("## 🎨 Thumbnail Prompt (always 16:9)\n")
    thumbnail_prompt = (
        f"A striking 16:9 YouTube thumbnail, 1280x720. The young explorer character — "
        f"orange hoodie, small backpack, round face, big curious eyes, short dark hair — "
        f"positioned to the left side with a shocked expression, mouth slightly open. "
        f"One huge dramatic visual element fills the right side of the frame representing "
        f"the core concept of '{headline_base}'. "
        f"Bold all-caps headline text \"{headline}\" in heavy bold lettering, yellow fill "
        f"with thick white outline, positioned for maximum readability. "
        f"Hard contrast, large simple shapes, everything designed to read clearly at 200 "
        f"pixels wide. {HOUSE_STYLE}. "
        f"No small details that die at thumbnail size, no watermark, no logos."
    )
    lines.append(f"```\n{thumbnail_prompt}\n```\n")
    
    lines.append("## 📝 Title Options (under 60 characters)\n")
    lines.append(f"1. {title}\n")
    lines.append(f"2. {title.replace('What If', 'What Would Happen If')}\n")
    # Curiosity gap variants
    lines.append(f"3. {headline_base}? Here's What Happens\n")
    lines.append(f"4. The Terrifying Truth About {headline_base}\n")
    lines.append(f"5. {title} — The Answer Will Shock You\n")
    
    lines.append("\n## 📄 Description\n")
    lines.append(f"```\n{hook}\n")
    lines.append(f"In this video, we explore what would really happen if {headline_base.lower()}.\n")
    lines.append(f"#WhatIf #WhatIfAnimation #AnimatedStories\n```\n")
    
    lines.append("## 🏷️ Tags\n")
    topic_words = headline_base.lower().split()[:3]
    topic_tag = " ".join(topic_words)
    lines.append("```\n")
    lines.append("what if, what if animation, animated stories, what if stories, science animation, ")
    lines.append(f"what if {topic_tag}, {topic_tag} explained, {topic_tag} science, ")
    lines.append(f"animated science, educational animation\n")
    lines.append("```\n")
    
    with open(output_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    
    print(f"✅ Thumbnail & metadata saved: {output_path}")
    
    cfg["status"]["thumbnail"] = True
    save_project(cfg)


if __name__ == "__main__":
    main()
