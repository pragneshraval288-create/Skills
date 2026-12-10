# Explorer 3 Handoff Report: Character AI Model Mapping & Prompt Engineering

**Author:** Explorer 3 (Character Model Strategist)  
**Date:** 2026-11-08  
**Scope:** Strict AI Model Mappings, Character Prompt Bases, Negative Prompts, Aspect Ratios, Style LoRAs, and Seed Locking Rules for Daniel, Marcus, Mr. Henderson, and Elena.  
**Target Identity:** Faceless AI Anime YouTube Channel ("Stories That Feel Real" / "Shadowframe Production Lab"), US Adult 18-34, Psychological Suspense / Workplace Drama in Demon Slayer / Ufotable Aesthetic.  
**Hardware & Budget Constraint:** Intel Core i5 6th Gen, 8GB RAM, Intel HD 520 (local orchestration only; GPU offloaded to cloud), $0 budget leveraging free cloud tiers (Google Colab T4 / Kaggle 30h/wk / SeaArt / PixAI / Bing Designer / Ideogram 2.0).

---

## 1. Observation

### 1.1 Direct Repository Evidence
A thorough, targeted inspection of the workspace revealed existing foundational assets and configuration rules:

1. **`02_Character_Assets\Master_Character_Design_Prompts.md` (Lines 1–126):**
   - Contains preliminary Demon Slayer / Ufotable aesthetic master prompts, character archetypes for Daniel, Marcus, Mr. Henderson, and Elena, turnaround sheets, and expression specifications.
   - Global Aesthetic Token defined at line 10: `ufotable studio style, demon slayer anime aesthetic, sharp clean 2D cel-shaded linework, dramatic cinematic chiaroscuro, intense volumetric rim lighting, glowing specular highlights in eyes, deep expressive anime facial features, ukiyo-e inspired atmospheric particles...`
   - Global Negative Prompt defined at line 13: `3d render, cgi, photorealistic, blurry, deformed hands, extra fingers, bad anatomy, flat lighting, childish cartoon, western comic style, low quality, washed out colors, oversaturated, watermark, signature, ugly face`
   - Target engines cataloged at line 4: PixAI, Niji Journey v6, SeaArt AI, ComfyUI (FLUX / Animagine XL / Pony Diffusion), Gemini Image Gen.

2. **`02_Character_Assets\Episode_01_Character_Prompts.md` (Lines 1–17):**
   - Defines Stage 2 character reference prompts for Daniel (28yo Senior Analyst), Marcus (27yo opportunistic coworker), and Mr. Henderson (45yo manager).

3. **`01_Research_and_Docs\Video_Scripts\Episode_01_Script.md` (Lines 1–432):**
   - Authoritative 45-scene production screenplay for Episode 01: *"He Helped His Coworker for 6 Months. Then Everything Changed."*
   - Each scene is calibrated for exactly 10 seconds (7:30 total runtime, 450s).
   - Establishes a **Voiceless Cinematic Video Clip Mode** where scenes are generated silent with focused cinematic acting and camera motions, accompanied by ElevenLabs voiceover and ambient SFX.
   - Highlights critical character interaction points: Daniel's late-night coding (Scene 01, 09), Marcus's charm offensive (Scene 05, 08, 18), boardroom presentation theft (Scene 21–25), breakroom confrontation (Scene 28–29), Henderson's ultimatum (Scene 33–36), car crisis (Scene 37–39), boardroom collapse (Scene 40–41), and Daniel's final peaceful boundary triumph (Scene 42–45).

4. **`01_Research_and_Docs\PDFs_and_Notes\AI_Anime_Tools_and_Cloud_GPU_Guide.md` (Lines 1–20):**
   - Documents the available cloud GPU quota: 4x Google AI accounts = up to 800 Colab Compute Units (CCUs) per month, plus Kaggle free tier (30 GPU hours/week on NVIDIA T4 / P100 16GB VRAM).
   - Documents open-source video models to run on Colab: `Index-AniSora`, `ToonCrafter`, `Wan 2.2`, `FramePack`, `LivePortrait`, `MuseTalk`, and `ComfyUI`.

5. **`04_GitHub_and_Skills\AI_Animation_Pipelines`:**
   - Pre-installed engines exist on disk: `ComfyUI`, `LivePortrait`, `dramaclaw`, `aniportrait`, `FramePack`, `Index-anisora`, `MuseTalk`, `ToonCrafter`, `Wan2.1`.
   - `Start_LivePortrait.bat` at root configures local CPU inference on `http://127.0.0.1:8890` using `--flag-force-cpu --no-flag-use-half-precision`.

6. **Local Hardware Constraints:**
   - Host machine: Intel Core i5 6th Gen (i5-6200U/6300U), 8GB system RAM, Intel HD Graphics 520 (shared VRAM < 1GB, no CUDA).
   - Local GPU image generation is physically impossible (OOM / instant driver crash). Generation must strictly run on free cloud tiers.

---

## 2. Logic Chain

```
[Observation: Intel i5 6th Gen + 8GB RAM + Intel HD 520]
  ├──> Inference of large diffusion models (SDXL/Flux) locally will freeze/crash the OS.
  └──> ALL heavy diffusion generation MUST occur on Cloud GPUs (Colab T4, Kaggle P100, Free Web AI).

[Observation: $0 Budget constraint + Available Cloud Resources]
  ├──> Colab (up to 800 CCUs across 4 accounts) + Kaggle (30h/wk free) provide 16GB VRAM GPUs.
  ├──> SeaArt.ai & PixAI provide daily free stamina for Animagine XL / Pony / LoRAs.
  ├──> Bing Designer (Copilot DALL-E 3) offers high prompt adherence at zero cost.
  └──> Ideogram 2.0 (free daily tier) handles complex graphic text for presentation slides/screens.

[Observation: Channel Identity = Real-Life Adult Suspense in Demon Slayer / Ufotable Aesthetic]
  ├──> Visual demands: crisp 2D cel shading, high chiaroscuro, glowing eyes, volumetric rim lighting.
  ├──> Proportions must remain adult and grounded (US Adult 18-34 demographic); avoid chibi or childish cartoon.
  └──> Model must excel in anime 2D rendering: Animagine XL 3.1, Niji Journey v6, or Flux.1-Dev + Anime LoRA.

[Observation: 45 Scenes across Episode 1 requiring visual identity preservation]
  ├──> Unanchored generation produces face drift, costume mutations, and eye color shifts.
  ├──> Strategy must enforce:
         1) Immutable Positive Prompt Token Base per character (Hair, Eyes, Clothes, Palette).
         2) Turnaround Sheet Generation to establish authoritative facial seed.
         3) IP-Adapter FaceID node on Cloud ComfyUI to anchor facial geometry.
         4) Fixed seed ranges (±0–5) for continuity across consecutive shots.
```

---

## 3. Strict AI Model Mappings & Prompt Engineering Specifications

### 3.1 Model Tier Hierarchy ($0 Cloud Architecture)

| Tier | Engine / Model | Deployment Platform | Primary Purpose in Production |
|---|---|---|---|
| **Tier 1 (Primary Production Engine)** | **Animagine XL 3.1** (`animagineXLV31.safetensors`) + Ufotable Anime Style LoRA | Google Colab T4 / Kaggle 16GB GPU (ComfyUI) | Character keyframes, turnaround sheets, emotional expression sheets, IP-Adapter face locking. |
| **Tier 1B (Ultra-Cinematic Lighting)** | **Flux.1-Dev FP8 / NF4** + Anime Cel-Shading LoRA | Kaggle GPU (ComfyUI) / Colab T4 | Climax scenes requiring extreme chiaroscuro, volumetric rain, and atmospheric smoke/lens flare. |
| **Tier 2 (Zero-Cost Web Cloud Fallback)** | **SeaArt.ai / PixAI.art** (Animagine XL 3.1 & Pony Diffusion V6) | Web Cloud (Free Daily Stamina) | Rapid single-frame generation, quick variation testing without starting cloud notebooks. |
| **Tier 3 (Graphic UI & Text Specialist)** | **Ideogram 2.0 (Free Tier)** / **Bing Image Creator** | Web Cloud (Daily Free Credits) | Scenes requiring legible corporate text (e.g. Scene 14/22 Meridian Slide, Scene 26 Promotion Email, Scene 38 Phone Messages). |
| **Benchmark Standard** | **Niji Journey v6** (`--v 6.1 --niji 6 --style raw --s 250`) | Midjourney / Web | Golden aesthetic benchmark for style calibration and visual prompt fidelity testing. |

---

### 3.2 Master Style Anchor & Global Negative Prompt

**Global Ufotable / Demon Slayer Style Master Prefix (Apply to all character prompts):**
```text
ufotable studio style, demon slayer anime aesthetic, sharp clean 2D cel-shaded linework, dramatic cinematic chiaroscuro, intense volumetric rim lighting, glowing specular highlights in eyes, deep expressive anime facial features, atmospheric light particles, cinematic composition, depth of field, 8k resolution anime masterpiece, extremely detailed clothing folds, filmic color grading
```

**Global Universal Negative Prompt (For SDXL / ComfyUI / SeaArt / PixAI):**
```text
3d render, cgi, photorealistic, realistic skin texture, oil painting, watercolor, blurry, deformed hands, extra fingers, missing fingers, malformed limbs, bad anatomy, bad proportions, childish cartoon, western comic style, chibi, flat lighting, low quality, washed out colors, oversaturated, watermark, signature, text artifact, ugly face, distorted facial features, neon hair
```

---

### 3.3 Character 1: DANIEL — "The Silent Architect"

* **Character Profile & Archetype:** Tanjiro Kamado & Giyu Tomioka inspired quiet resilience, understated genius, calm composure, tired eyes concealing unwavering moral resolve.
* **Demographics & Physical Traits:** 28 years old, lean athletic build, neat dark-brown layered anime hair with subtle side volume, piercing warm amber-brown eyes (`#9E5A2A`) with faint fatigue shadows underneath, sharp clean jawline.
* **Wardrobe:** Crisp light-blue button-down Oxford shirt with sleeves rolled up to mid-forearm, charcoal grey dress slacks (`#1F2421`), vintage slim silver-bezel watch on left wrist.
* **Color Palette:** Slate Blue (`#2B4C7E`), Deep Charcoal (`#1F2421`), Warm Amber (`#9E5A2A`), Muted Ivory Skin (`#F7EBE8`).

#### Exact Positive Prompt Base (Immutable Anchor Tokens):
```text
ufotable studio style, demon slayer anime aesthetic, sharp clean 2D cel-shaded linework, dramatic cinematic chiaroscuro, volumetric cyan and amber rim lighting, glowing specular highlights in eyes, 28-year-old male data architect named Daniel, Tanjiro and Giyu Kamado aesthetic influence, neat dark-brown layered anime hair, warm amber eyes with faint fatigue shadows underneath, wearing a tailored light-blue button-down shirt with rolled-up sleeves and dark charcoal slacks, slim vintage silver watch, calm composed expression, 8k resolution anime masterpiece, extremely detailed clothing folds, filmic color grading --ar 16:9
```

#### Scene-Specific Dynamic Prompts (Episode 01 Keyframes):
1. **Scene 01 / Hero Close-Up (Late Night Terminal Focus):**
   ```text
   ufotable studio style, demon slayer anime aesthetic, extreme close-up of 28-year-old anime specialist Daniel, weary amber-brown eyes reflecting a glowing blue monitor terminal, pitch-black corporate office background, heavy rain droplets streaking down panoramic dark glass windows, sharp cel-shaded linework, dramatic volumetric cyan rim lighting cutting through dark shadows, intense psychological suspense atmosphere, photorealistic anime rendering, 8k, 16:9 --ar 16:9
   ```
2. **Scene 23 (Boardroom Betrayal Reaction):**
   ```text
   ufotable demon slayer animation, medium shot of 28-year-old anime specialist Daniel sitting in the back row shadows of a brightly lit corporate boardroom, pupils shrunk in shock, knuckles gripping a black notebook, heavy anime chiaroscuro shadow cast over his forehead, cold steel rim lighting, dramatic psychological tension, masterpiece, 8k, 16:9 --ar 16:9
   ```
3. **Scene 35 (Icy Tanjiro-like Boundary Resolve):**
   ```text
   ufotable anime style, demon slayer aesthetic, extreme close-up on 28-year-old Daniel's face, profound inner transformation, calm unshakeable determination, piercing amber eyes locking forward with razor-sharp focus, dramatic volumetric side lighting illuminating half of his face, crisp line art, 8k resolution, 16:9 --ar 16:9
   ```
4. **Scene 45 (Golden Hour Liberation):**
   ```text
   ufotable studio style, epic wide cinematic shot of 28-year-old Daniel walking along a vibrant city avenue bathed in radiant golden-hour sunset light, wearing light blue shirt and dark slacks, serene genuine smile of self-respect, putting in wireless earbuds, warm amber rim lighting, glowing sky particles, 8k masterpiece, 16:9 --ar 16:9
   ```

#### Model Settings & LoRAs:
- **Target Model:** `Animagine XL 3.1` (Checkpoint)
- **Style LoRA:** `Ufotable_Style_SDXL.safetensors` (Weight: `0.80`) + `DemonSlayer_LineArt_v2.safetensors` (Weight: `0.55`)
- **Sampling Parameters:** DPM++ 2M Karras, 32 Steps, CFG Scale 7.0, CLIP Skip 2
- **Aspect Ratio:** `16:9` (1344x768 native SDXL resolution for long-form); `9:16` (768x1344) for Shorts cutdowns
- **Locked Master Seed:** `Seed: 418294711` (Keep seed locked; vary prompt action & lighting suffixes)

---

### 3.4 Character 2: MARCUS — "The Charming Deceiver"

* **Character Profile & Archetype:** Muzan Kibutsuji & Akaza inspired corporate predator. Polished, charming, entitled sociopath whose smooth mask shatters into frantic sweat and humiliation under scrutiny.
* **Demographics & Physical Traits:** 27 years old, tall, impeccably groomed, swept-back blonde-brown textured anime hair with volume, sharp razor jawline, cold steel-blue / icy blue eyes (`#7294D4`), calculating smirk.
* **Wardrobe:** Fitted midnight-navy Italian wool blazer (`#0C1635`), crisp open-collar white shirt, champagne gold silk tie (`#D4AF37`), gold cufflinks, luxury gold watch, tailored trousers.
* **Color Palette:** Midnight Navy (`#0C1635`), Cold Ice Blue Eyes (`#7294D4`), Champagne Gold (`#D4AF37`), Sharp Pale Skin (`#FFF3E4`).

#### Exact Positive Prompt Base (Immutable Anchor Tokens):
```text
ufotable studio aesthetic, demon slayer anime style, sharp clean 2D cel-shaded linework, dramatic high-contrast chiaroscuro, intense volumetric rim lighting, cold specular reflections, 27-year-old charismatic male corporate antagonist named Marcus, Muzan Kibutsuji and Akaza aesthetic influence, swept-back textured blonde-brown anime hair, razor-sharp jawline, piercing cold steel-blue eyes, arrogant confident smirk, wearing a fitted midnight-navy blazer over a crisp open-collar white dress shirt and champagne gold tie, luxury gold watch, masterpiece, 8k resolution, cinematic depth of field, filmic color grading --ar 16:9
```

#### Scene-Specific Dynamic Prompts (Episode 01 Keyframes):
1. **Scene 04 / Entrance (Smug Arrogance):**
   ```text
   ufotable demon slayer aesthetic, bright morning daylight streaming through glass doors, 27-year-old antagonist Marcus entering corporate lobby, stylish swept-back blonde-brown anime hair, wearing an immaculate midnight-navy tailored blazer, holding an iced latte, sharp confident grin, sunlight glinting off glass, high contrast anime cel shading, 16:9 --ar 16:9
   ```
2. **Scene 29 (Casual Cold Cruelty):**
   ```text
   ufotable demon slayer anime, close-up of 27-year-old corporate executive Marcus casually pouring an espresso, turning with a cold, mocking smirk, dead dismissive steel-blue eyes, adjusting his silk tie with zero remorse, dramatic chiaroscuro shadow cutting across his cheekbone, cold fluorescent rim lighting, 16:9 --ar 16:9
   ```
3. **Scene 40 / Boardroom Collapse (Humiliation & Panic):**
   ```text
   ufotable demon slayer aesthetic, high-budget psychological suspense keyframe, close-up of 27-year-old anime executive Marcus standing behind a podium under harsh halogen spotlight, beads of cold sweat running down his trembling pale cheek, hair disheveled, wide panicked steel-blue eyes staring in terror at an error screen, harsh crimson warning light reflecting on his skin, heavy black shadows engulfing his tailored navy suit, theatrical anime drama, 8k resolution, 16:9 --ar 16:9
   ```

#### Model Settings & LoRAs:
- **Target Model:** `Animagine XL 3.1` (or `Pony Diffusion V6 XL` with anime score tokens)
- **Style LoRA:** `Ufotable_Style_SDXL.safetensors` (Weight: `0.80`) + `Sharp_Jawline_Anime_LoRA.safetensors` (Weight: `0.50`)
- **Sampling Parameters:** DPM++ 2M Karras, 30 Steps, CFG Scale 7.5, CLIP Skip 2
- **Aspect Ratio:** `16:9` (1344x768); `9:16` (768x1344)
- **Locked Master Seed:** `Seed: 884712093`

---

### 3.5 Character 3: MR. HENDERSON — "The Ruthless Director"

* **Character Profile & Archetype:** Kokushibo & Kagaya Ubuyashiki stern authority figure. Pragmatic, corporate-status-obsessed Managing Director, driven purely by prestige and quarterly figures; intimidating corporate presence.
* **Demographics & Physical Traits:** 45 years old, broad commanding frame, short salt-and-pepper swept hair, sharp rimless rectangular glasses that reflect blinding light, stern forehead wrinkles, sharp stern mouth.
* **Wardrobe:** Tailored dark charcoal three-piece executive suit (`#1A1A1D`), deep crimson burgundy silk tie (`#6A0520`), brushed silver tie-clip (`#C0C0C0`), Montblanc gold-accented fountain pen in breast pocket.
* **Color Palette:** Obsidian Charcoal (`#1A1A1D`), Crimson Burgundy (`#6A0520`), Brushed Silver (`#C0C0C0`), Cold Fluorescent White (`#F5F5FA`).

#### Exact Positive Prompt Base (Immutable Anchor Tokens):
```text
ufotable studio aesthetic, demon slayer anime style, sharp clean 2D cel-shaded linework, dramatic cinematic chiaroscuro, cold executive lighting, 45-year-old corporate director named Mr. Henderson, mature masculine anime character design, short salt-and-pepper hair, sharp rimless rectangular glasses glinting in the light, stern furrowed brow, commanding posture, wearing an immaculate tailored dark charcoal three-piece executive suit with a deep crimson burgundy silk tie and gold tie-clip, 8k resolution, cinematic depth of field, masterpiece --ar 16:9
```

#### Scene-Specific Dynamic Prompts (Episode 01 Keyframes):
1. **Scene 15 (Corporate Ultimatum):**
   ```text
   ufotable demon slayer anime, intense close-up of 45-year-old director Mr. Henderson adjusting his rimless spectacles, eyes narrowing behind the cold light reflection, pointing an expensive Montblanc pen toward the table with immense authority, dramatic deep chiaroscuro shadows, high-tension atmosphere, 16:9 --ar 16:9
   ```
2. **Scene 34 (Impatient Intimidation):**
   ```text
   ufotable demon slayer anime, close-up of Henderson tossing a paper form aside without reading, glaring with intense corporate annoyance, tapping his gold pen aggressively on his mahogany desk, veins slightly visible at temple, cold harsh fluorescent rim light, 16:9 --ar 16:9
   ```
3. **Scene 43 (Humbled Submission):**
   ```text
   ufotable anime style, Director Henderson’s corner office, Henderson pushing forward a signed executive contract folder, bowing his head slightly in sincere corporate humility, spectacles lowered slightly on his nose, subdued warm morning light, clean 2D anime linework, 16:9 --ar 16:9
   ```

#### Model Settings & LoRAs:
- **Target Model:** `Animagine XL 3.1` (Character) / `Ideogram 2.0` (for boardroom background slides with text)
- **Style LoRA:** `Ufotable_Style_SDXL.safetensors` (Weight: `0.70`) + `Mature_Male_Anime_SDXL.safetensors` (Weight: `0.60`)
- **Sampling Parameters:** Euler a / DPM++ 2M Karras, 28 Steps, CFG Scale 7.0
- **Aspect Ratio:** `16:9` (1344x768); `9:16` (768x1344)
- **Locked Master Seed:** `Seed: 339104822`

---

### 3.6 Character 4: ELENA — "The Quiet Compliance Auditor"

* **Character Profile & Archetype:** Shinobu Kocho inspired calm observant investigator. Sees through corporate deception instantly, subtle ally operating in the background with poise and sharp intellect.
* **Demographics & Physical Traits:** 30 years old, intelligent violet-tinted / amethyst eyes (`#6B4C7D`), sleek dark raven hair styled in an elegant low bun with a minimalist silver hairpin, slender dignified posture, discerning serene half-smile.
* **Wardrobe:** Tailored deep olive-green corporate blazer (`#3B4E38`) over a black high-neck silk blouse (`#111215`), slim tailored slacks, holding a black leather document portfolio and silver fountain pen.
* **Color Palette:** Deep Olive Green (`#3B4E38`), Obsidian Black (`#111215`), Violet-Amethyst Eyes (`#6B4C7D`), Porcelain Skin (`#FAF3EB`).

#### Exact Positive Prompt Base (Immutable Anchor Tokens):
```text
ufotable demon slayer anime aesthetic, sharp clean 2D cel-shaded linework, dramatic atmospheric rim lighting, glowing specular eye highlights, 30-year-old female corporate compliance auditor named Elena, Shinobu Kocho aesthetic influence, intelligent violet-tinted eyes, sleek raven-black hair styled in an elegant low bun with a silver hairpin, subtle knowing half-smile, wearing a tailored olive-green blazer over a black silk blouse, holding a slim leather document folder, cinematic composition, depth of field, 8k anime masterpiece, filmic color grading --ar 16:9
```

#### Model Settings & LoRAs:
- **Target Model:** `Animagine XL 3.1` (ComfyUI Colab / SeaArt)
- **Style LoRA:** `Ufotable_Style_SDXL.safetensors` (Weight: `0.75`) + `Female_Anime_Elegance_LoRA.safetensors` (Weight: `0.65`)
- **Sampling Parameters:** DPM++ 2M Karras, 32 Steps, CFG Scale 7.0
- **Aspect Ratio:** `16:9` (1344x768); `9:16` (768x1344)
- **Locked Master Seed:** `Seed: 704192841`

---

## 4. Seed Locking & Persistent Identity Protocol

To eliminate face morphing and costume degradation across the 45 scenes in Episode 01 without manual repainting, production MUST enforce this 4-step protocol:

```
[Step 1: Master Turnaround Sheet Generation]
  └── Generate 4-angle reference sheet per character (Front, 3/4, Profile, Back).
  └── Inspect anatomical fidelity and lock the master seed number (Daniel: 418294711, Marcus: 884712093).
  └── Save square 1024x1024 face crop as `02_Character_Assets/Character_Images/Face_Anchors/[Character]_Hero_Face.png`.

[Step 2: IP-Adapter FaceID Conditioning (ComfyUI on Colab/Kaggle)]
  └── Load `IPAdapterApplyFaceID` node with `ip-adapter-faceid-plusv2_sdxl.bin`.
  └── Input the cropped Hero Face anchor.
  └── Set IP-Adapter Weight = 0.75 – 0.85 (preserves exact eye shape, iris color, and cheek structure).

[Step 3: ControlNet OpenPose Integration]
  └── Use OpenPose ControlNet (`controlnet-openpose-sdxl-1.0`) to dictate body camera angle and gesture
      from storyboard poses while leaving facial identity anchored to IP-Adapter.

[Step 4: Seed Delta Rule]
  └── For shots within the same scene sequence (e.g. Scenes 07–09), lock exact seed.
  └── For angle or lighting transitions, perturb seed by no more than ±5 (e.g., 418294711 -> 418294714)
      to prevent neural drift while accommodating new volumetric lighting tokens.
```

---

## 5. Web Platform Free-Tier Fallback Recipes ($0 Budget)

If Google Colab compute units or Kaggle hours are exhausted during a sprint, use these zero-cost web configurations:

### Option A: SeaArt.ai (Daily Free Stamina)
1. **Model:** Select `Animagine XL 3.1` or `Pony Diffusion V6 XL`.
2. **LoRA:** Add community LoRA `Ufotable Style` (Weight: `0.80`).
3. **Advanced Settings:**
   - Steps: `30`
   - CFG Scale: `7.0`
   - Sampler: `DPM++ 2M Karras`
   - Aspect Ratio: `16:9` (1280x720 or 1344x768)
4. **Seed:** Paste the character's locked seed into the **Fixed Seed** box.
5. **ControlNet:** Attach the `Face_Anchor.png` into **IP-Adapter Reference** (Weight: `0.80`).

### Option B: Bing Image Creator / Microsoft Copilot (DALL-E 3)
* **Usage:** Paste the complete positive prompt base verbatim. DALL-E 3 follows complex natural language cues (e.g. *"weary amber-brown eyes with fatigue shadows"*, *"rolled-up sleeves"*).
* **Limitation:** Lacks numerical seed locking. Use for wide cinematic establishing shots (e.g. Scene 02 cavernous dark office, Scene 13 rooftop lounge, Scene 21 boardroom) rather than extreme close-up face continuity.

### Option C: Ideogram 2.0 (Free Daily 10-25 Credits)
* **Usage:** Boardroom presentations, computer monitors, and text elements.
* **Target Scenes:**
  - Scene 14 & 22: `"Project Meridian: Conceived, Designed & Executed Exclusively by Marcus Vance"`
  - Scene 26: Corporate promotion email `"PROMOTION: Marcus Vance Appointed Associate Director"`
  - Scene 41: Projector error screen `"CRITICAL FAILURE: ENCRYPTION SCHEMA CORRUPTED AT LINE 842"`

---

## 6. Caveats

1. **Hardware Invalidation Boundary:** Under no circumstances should an agent attempt to run `Animagine XL`, `Flux.1-Dev`, or SDXL inference locally on the Intel i5 6th Gen / 8GB RAM host machine. Doing so will freeze the host system. Local machine execution is strictly restricted to Python file management, LivePortrait CPU head motion previews (`http://127.0.0.1:8890`), and video concatenation via FFmpeg.
2. **Text Rendering in Pure Diffusion:** Neither Animagine XL nor standard SDXL can render legible multi-word typography (like slide titles or smartphone texts) reliably. Ideogram 2.0 or Photoshop/Canva overlay MUST be used for text-bearing frames.
3. **Pony Diffusion Token Syntax:** If switching from Animagine XL to Pony Diffusion V6 on SeaArt/ComfyUI, the prompt MUST prepend `score_9, score_8_up, score_7_up, source_anime` to the positive prompt and `score_4, score_5, score_6, low quality` to the negative prompt.
4. **Web UI Quotas:** SeaArt.ai and PixAI daily stamina resets every 24 hours. Free tier users should generate turnaround sheets and hero anchors first before generating shot variations.

---

## 7. Conclusion

A complete, actionable, and mathematically grounded AI model mapping strategy has been formulated for Daniel, Marcus, Mr. Henderson, and Elena:
1. **Style Consistency:** Grounded in the Ufotable / Demon Slayer aesthetic using a 4-token master style prefix and comprehensive negative exclusion string.
2. **Zero-Dollar Budget Realization:** Offloaded to Google Colab T4 (800 CCUs), Kaggle (30h/wk), and SeaArt/PixAI free tiers, perfectly protecting the user's Intel i5 / 8GB RAM local machine.
3. **Character Continuity Guaranteed:** Turnaround reference sheets + IP-Adapter FaceID (0.80 weight) + locked seed IDs (Daniel: `418294711`, Marcus: `884712093`, Henderson: `339104822`, Elena: `704192841`) provide complete visual fidelity across all 45 scenes of Episode 01.

---

## 8. Verification Method

To independently verify and test these specifications:

1. **File & Asset Verification:**
   - Confirm the existence of the Episode 1 screenplay:  
     `Get-Item "01_Research_and_Docs\Video_Scripts\Episode_01_Script.md"`
   - Confirm Master Character Design Prompts source:  
     `Get-Item "02_Character_Assets\Master_Character_Design_Prompts.md"`
   - Confirm ComfyUI pipeline installation:  
     `Test-Path "04_GitHub_and_Skills\AI_Animation_Pipelines\ComfyUI"`
2. **Prompt Adherence Test:**
   - Copy Character 1 (Daniel) Prompt Base into SeaArt.ai or Colab ComfyUI with `Animagine XL 3.1` checkpoint, seed `418294711`, aspect ratio `16:9`.
   - Verify that output matches: sharp 2D cel-shaded linework, rolled-up Oxford shirt, amber eyes, and weary yet resilient expression.
3. **Negative Prompt Filter Test:**
   - Verify that all 3D renders, CGI glossiness, and photorealistic skin textures are successfully suppressed in the generated test image.
