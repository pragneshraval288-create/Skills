# Survey Report: Tools & Repository Infrastructure (R1 Investigation)
**Target Directory:** `E:\YouTube_Studio\04_GitHub_and_Skills`  
**Author:** Survey Explorer 1 (Tools & Repo Infrastructure)  
**Agent ID:** `teamwork_explorer_survey_1`  
**Date:** 2026-11-08  
**Reference Task:** ORIGINAL_REQUEST.md — Requirement R1 (Install Factory Droid & Lemo-Opuscar)  

---

## 1. Executive Summary

This investigation surveys the infrastructure, local environment, and installation mechanics for **Factory Droid** and **Lemo-Opuscar** under Windows 10/11 at `E:\YouTube_Studio\04_GitHub_and_Skills\`.

### Key Findings at a Glance:
1. **Existing Architecture Pattern in `04_GitHub_and_Skills/`:** Every pipeline and server is maintained as an independent, standalone Git repository directly under dedicated subfolders (`AI_Animation_Pipelines/`, `MCP_Servers/`, `Automation_Scripts/`).
2. **Factory Droid CLI:**
   - **Identity:** Official AI software engineering agent CLI by **Factory AI** (`https://factory.ai`).
   - **Remote Repo:** `https://github.com/Factory-AI/factory.git` (Public, branch: `main`).
   - **Package:** NPM package `@factory/cli` (v1.6.0) / `droid` (v0.218.2).
   - **Current System Status:** Already globally installed in the host's `E:\Hermes\node` environment (v0.218.2) and immediately accessible via Windows PATH (`droid --version` returned `0.218.2`).
   - **Recommended Local Target:** Clone/link to `E:\YouTube_Studio\04_GitHub_and_Skills\factory_droid` with launcher `Start_Factory_Droid.bat`.
3. **Lemo-Opuscar:**
   - **Identity:** Open-source code-driven animation studio and agent skill developed by **Lemomo (LemoLab)**.
   - **Remote Repo:** `https://github.com/lemomo-ai/lemo-opuscar.git` (Public, default branch: `main`).
   - **Capabilities:** Produces cinematic animation and short films completely via code (HTML5 Canvas, WebGL, SVG, Python audio synthesis, and FFmpeg muxing) without deep-learning video model cloud inference costs. Ships with **66 ready-to-use film styles** (e.g. Art Deco, Ukiyo-e, Stained Glass, Isometric Infographics, Impasto Oil, Satellite Briefings).
   - **System Compatibility:** Requires Node.js >= 20, Python 3.11-3.13, and FFmpeg. The host system **fully meets every single requirement** natively.
   - **Recommended Local Target:** `E:\YouTube_Studio\04_GitHub_and_Skills\lemo-opuscar` (with a launcher in `Automation_Scripts/Start_Lemo_Opuscar.bat`).

---

## 2. Windows Environment Capabilities Audit

A thorough empirical check of the runtime environment was conducted on the host system:

| Tool / Runtime | Detected Version | Executable Path / Origin | Requirement Status |
|---|---|---|---|
| **Git** | `2.51.0.windows.1` | System PATH | Fully supported |
| **Node.js** | `v24.19.0` | System PATH | Meets all criteria (Node >= 20) |
| **npm** | `11.17.0` | System PATH | Fully supported |
| **Python** | `3.11.9` | `C:\Users\hp\AppData\Local\Programs\Python\Python311\python.exe` | Meets all criteria (3.11-3.13) |
| **pip** | `24.0` | Python 3.11 site-packages | Fully supported |
| **FFmpeg** | `9.0.2-essentials` | System PATH (`gyan.dev` build with x264/x265/audio codecs) | Fully supported |
| **PowerShell** | `5.1.19041.7802` | `C:\Windows\System32\WindowsPowerShell\v1.0` | Fully supported |
| **uv** | Present | `E:\Hermes\bin\uv.exe` | Fast Python package management ready |
| **Claude CLI** | Present | `C:\Users\hp\AppData\Roaming\npm\claude.ps1` | Claude Code skill registration ready |
| **Droid CLI** | `0.218.2` | `E:\Hermes\node\droid.ps1` | Functional & tested |

All prerequisite runtimes are already installed, correctly configured, and accessible on the command line.

---

## 3. Current State of `04_GitHub_and_Skills/`

The directory contains 4 primary structural domains, where every module functions as an isolated Git repo or skill:

```
04_GitHub_and_Skills/
├── AI_Animation_Pipelines/
│   ├── aniportrait/             (Git repo: Audio & landmark driven portrait animation)
│   ├── ComfyUI/                 (Git repo: Node-based modular visual AI engine)
│   ├── dramaclaw/               (Git repo: Script-to-film pipeline with infinite canvas)
│   ├── FramePack/               (Git repo: Fixed memory overhead video diffusion)
│   ├── Index-anisora/           (Git repo: Bilibili anime video diffusion framework)
│   ├── LivePortrait/            (Git repo: Local CPU server on port 8890, 51 weights in pretrained_weights/)
│   ├── MoneyPrinterTurbo/       (Git repo: Automated short-video generation pipeline)
│   ├── MuseTalk/                (Git repo: Real-time lip synchronization)
│   ├── ToonCrafter/             (Git repo: First-to-last frame anime interpolation)
│   └── Wan2.1/                  (Git repo: Alibaba cinematic text/image-to-video diffusion)
├── AI_Skills_and_Prompts/
│   └── SKILL.md                 (Shadowframe Production Lab YouTube master skill)
├── Automation_Scripts/
│   ├── Start_LivePortrait_Local.bat (One-click CPU launcher for LivePortrait)
│   └── Start_YouTube_MCP.bat        (Supergateway + Cloudflare tunnels for ports 8000/8001)
└── MCP_Servers/
    ├── davinci-resolve-mcp/     (Git repo: DaVinci Resolve editing automation)
    ├── mcp-server-youtube-transcript/ (Git repo: Subtitle & transcript scraping)
    ├── Pixelle-MCP/             (Git repo: AI image/audio generation MCP)
    ├── youtube-mcp-server/      (Git repo: pauling-ai channel analytics & management)
    ├── youtube_mcp/             (Git repo: glonorce competitor research & comments)
    ├── cloudflared.exe          (Cloudflare tunnel binary)
    ├── mcp_config.json          (MCP client configuration file)
    └── package.json             (NPM configuration & supergateway dependencies)
```

---

## 4. Tool Deep-Dive: Factory Droid CLI

### 4.1 What It Is
Factory Droid is an autonomous software engineering terminal agent created by **Factory AI**. It operates in three main paradigms:
1. **Interactive TUI (`droid`):** A full-screen terminal interface for multi-turn conversational coding, multi-file unified diff previews, slash commands (`/mcp`, `/skills`, `/model`), and interactive review.
2. **Headless Execution (`droid exec`):** Direct scriptable execution for pipelines, automated code reviews, or cron tasks (e.g. `droid exec "check project health"`).
3. **MCP Server Integration (`droid mcp`):** Native Model Context Protocol client capable of binding to local MCP servers (such as those already residing in `04_GitHub_and_Skills/MCP_Servers`).

### 4.2 Installation Mechanics on Windows
Factory AI provides three official distribution channels:
1. **PowerShell Web Installer:**
   ```powershell
   irm https://app.factory.ai/cli/windows | iex
   ```
2. **NPM Global Package:**
   ```powershell
   npm install -g @factory/cli
   ```
3. **Repository Source:**
   ```powershell
   git clone https://github.com/Factory-AI/factory.git
   ```

### 4.3 Host Verification
The host machine already has Factory Droid installed at `E:\Hermes\node\node_modules\droid` (v0.218.2). Empirical tests confirm:
- `droid --version` outputs: `0.218.2` (Exit Code 0).
- `droid --help` succeeds, documenting `exec`, `mcp`, `plugin`, `doctor`, and `resume` commands.

### 4.4 Recommended Implementation in `04_GitHub_and_Skills/`
To make Factory Droid a first-class citizen of `E:\YouTube_Studio\04_GitHub_and_Skills\`:
1. Create target folder: `E:\YouTube_Studio\04_GitHub_and_Skills\factory_droid`.
2. Clone the official repository or install a localized package:
   ```powershell
   git clone --depth 1 https://github.com/Factory-AI/factory.git E:\YouTube_Studio\04_GitHub_and_Skills\factory_droid
   ```
3. Create a project configuration `E:\YouTube_Studio\04_GitHub_and_Skills\factory_droid\README.md` documenting usage, MCP links to `../MCP_Servers/mcp_config.json`, and headless execution commands.
4. Add an automation launcher script `E:\YouTube_Studio\04_GitHub_and_Skills\Automation_Scripts\Start_Factory_Droid.bat`.

---

## 5. Tool Deep-Dive: Lemo-Opuscar

### 5.1 What It Is
**Lemo-Opuscar** (`lemomo-ai/lemo-opuscar`) is an innovative open-source film studio and agent skill built specifically for AI coding assistants (particularly Claude Code and Claude Opus 5.5).

Rather than generating video frames through heavy GPU diffusion models (e.g., Wan 2.1 or Kling AI) which require paid APIs or high VRAM, Lemo-Opuscar **generates animation entirely through code**:
- **Visuals:** Programmed via HTML5 Canvas, WebGL shaders, CSS motion, and SVG vector graphics rendered locally in headless Chrome/Puppeteer.
- **Audio & Music:** Local Python-based sound synthesis, speech/narration compilation, and audio processing.
- **Assembly:** Automatic stitching and muxing via local **FFmpeg**.
- **Styles Catalog:** Comes pre-packaged with **66 distinct artistic film styles**, each configured with a comprehensive `STYLE.md` definition file (covering camera motion, physics, palettes, and rendering rules) and verified demo code.

### 5.2 Style Catalog Highlights
Among its 66 pre-configured styles are:
- `art-deco`: Geometric 1930s poster animation, gold leaf line work, bold lacquer tones.
- `iso-infographic`: Isometric 3D explanatory diagrams and data visualizations.
- `stained-glass`: Medieval luminous leaded glass with physical light refraction.
- `ukiyo-e`: Japanese woodblock print aesthetic with traditional paper textures.
- `watercolor-brush`: Hand-painted fluid animations with pigment bleed physics.
- `swiss-motion`: Minimalist, high-impact typographic and graphic motion.
- `satellite-briefing`: Top-secret intelligence / aerial radar briefing animations.
- `exploded-teardown`: Technical hardware/architectural schematic breakdowns.

### 5.3 System Requirements vs Local Environment
| Prerequisite | Required | System Value | Match Status |
|---|---|---|---|
| Node.js | >= 20.0 | v24.19.0 | PASS |
| Python | 3.11 – 3.13 | 3.11.9 | PASS |
| FFmpeg | Required | 9.0.2-essentials | PASS |
| Claude CLI | Optional / Recommended | Present | PASS |
| Git | Required | 2.51.0 | PASS |

### 5.4 Recommended Implementation in `04_GitHub_and_Skills/`
1. Clone the repository directly into `04_GitHub_and_Skills/lemo-opuscar`:
   ```powershell
   git clone https://github.com/lemomo-ai/lemo-opuscar.git E:\YouTube_Studio\04_GitHub_and_Skills\lemo-opuscar
   ```
2. Install Node and Python dependencies:
   ```powershell
   cd E:\YouTube_Studio\04_GitHub_and_Skills\lemo-opuscar
   npm install
   if (Test-Path requirements.txt) { pip install -r requirements.txt }
   ```
3. Register with Claude Code (if desired for Claude sessions):
   ```powershell
   claude plugin marketplace add lemomo-ai/lemo-opuscar
   claude plugin install lemo-opuscar@lemolab
   ```
4. Create an automation launcher `E:\YouTube_Studio\04_GitHub_and_Skills\Automation_Scripts\Start_Lemo_Opuscar.bat` allowing one-click initialization or headless style rendering.
5. Create a verification script `verify_opuscar.py` or check `styles/` count (66 styles).

---

## 6. Synthesis: Recommended Execution Plan for Worker Agent

When implementing Requirement R1, the Worker Agent should execute the following sequence:

### Step 1: Clone and Set Up Lemo-Opuscar
```powershell
cd E:\YouTube_Studio\04_GitHub_and_Skills
git clone https://github.com/lemomo-ai/lemo-opuscar.git lemo-opuscar
cd lemo-opuscar
npm install
```

### Step 2: Set Up Factory Droid in `04_GitHub_and_Skills/`
```powershell
cd E:\YouTube_Studio\04_GitHub_and_Skills
git clone --depth 1 https://github.com/Factory-AI/factory.git factory_droid
```
*(Note: As `droid` CLI v0.218.2 is already operational globally on PATH, this repo provides the full local codebase, examples, configuration specs, and documentation).*

### Step 3: Add Automation Launcher Scripts
1. Create `E:\YouTube_Studio\04_GitHub_and_Skills\Automation_Scripts\Start_Factory_Droid.bat`:
   ```bat
   @echo off
   TITLE Factory Droid CLI - YouTube Studio
   COLOR 0B
   cd /d "E:\YouTube_Studio"
   echo Starting Factory Droid CLI...
   droid
   pause
   ```
2. Create `E:\YouTube_Studio\04_GitHub_and_Skills\Automation_Scripts\Start_Lemo_Opuscar.bat`:
   ```bat
   @echo off
   TITLE Lemo-Opuscar Film Studio
   COLOR 0E
   cd /d "E:\YouTube_Studio\04_GitHub_and_Skills\lemo-opuscar"
   echo Lemo-Opuscar Code-Driven Film Studio Ready.
   echo Styles available under styles/
   pause
   ```

### Step 4: Verification and Audit
Run:
```powershell
Test-Path "E:\YouTube_Studio\04_GitHub_and_Skills\lemo-opuscar\.git"
(Get-ChildItem "E:\YouTube_Studio\04_GitHub_and_Skills\lemo-opuscar\styles").Count
droid --version
Test-Path "E:\YouTube_Studio\04_GitHub_and_Skills\factory_droid\.git"
```
Expectation: Both `.git` folders exist, styles count equals 66, `droid --version` returns `0.218.2` or later.

---

## 7. Downstream Documentation Updates

Upon installation, the following files must be updated:
1. `E:\YouTube_Studio\04_GitHub_and_Skills\AI_Skills_and_Prompts\SKILL.md`:
   - Add `lemo-opuscar` under section 5 ("AI Animation & Video Generation Engines") as a zero-GPU code-driven video generator.
   - Add `Factory Droid` under automation tools.
2. `E:\YouTube_Studio\MASTER_STRATEGY.md`:
   - Reference `lemo-opuscar` in relevant production phases (e.g. explainer segments, stylized animations, title sequences).
   - Reference `Factory Droid` as an autonomous code and CLI execution agent harness.
3. `E:\YouTube_Studio\PROJECT.md`:
   - Update Feature Inventory and Directory Boundaries.
4. `E:\YouTube_Studio\PROJECT_PROGRESS_LOG.md`:
   - Log the installation of both tools under the historical and micro-task progress audit.
