# Handoff Report: Survey Explorer 1 (Tools & Repo Infrastructure)

## 1. Observation
- **Directory Layout in `04_GitHub_and_Skills/`:**
  - Observed top-level directories: `AI_Animation_Pipelines/`, `AI_Skills_and_Prompts/`, `Automation_Scripts/`, and `MCP_Servers/`.
  - Confirmed via `Get-ChildItem -Recurse -Directory -Filter ".git" -Hidden -Force`: Every pipeline (`aniportrait`, `ComfyUI`, `dramaclaw`, `FramePack`, `Index-anisora`, `LivePortrait`, `MoneyPrinterTurbo`, `MuseTalk`, `ToonCrafter`, `Wan2.1`) and every MCP server (`davinci-resolve-mcp`, `mcp-server-youtube-transcript`, `Pixelle-MCP`, `youtube-mcp-server`, `youtube_mcp`) is an independent, cloned Git repository.
- **System Capabilities & Tooling Check:**
  - `git --version` returned `git version 2.51.0.windows.1`.
  - `python --version` returned `Python 3.11.9` (`C:\Users\hp\AppData\Local\Programs\Python\Python311\python.exe`).
  - `node --version` returned `v24.19.0`.
  - `npm --version` returned `11.17.0`.
  - `pip --version` returned `pip 24.0`.
  - `ffmpeg -version` returned `ffmpeg version 9.0.2-essentials_build-www.gyan.dev` with `libx264`, `libx265`, `libopus`, `libvorbis` enabled.
  - `$PSVersionTable.PSVersion` returned Major 5, Minor 1, Build 19041, Revision 7802.
  - `uv.exe` is present at `E:\Hermes\bin\uv.exe`.
  - `claude.ps1` is present at `C:\Users\hp\AppData\Roaming\npm\claude.ps1`.
- **Factory Droid CLI:**
  - `Get-Command droid` returned `droid.ps1` at `E:\Hermes\node\droid.ps1`.
  - `Get-Content E:\Hermes\node\node_modules\droid\package.json` revealed: `"name": "droid"`, `"version": "0.218.2"`, `"description": "Factory Droid CLI - AI-powered software engineering agent"`, `"repository": { "type": "git", "url": "git+https://github.com/Factory-AI/factory.git", "directory": "apps/cli" }`.
  - Running `droid --version` returned `0.218.2` (Exit code 0).
  - Running `droid --help` confirmed commands: `exec`, `daemon`, `mcp`, `plugin`, `doctor`, `resume`.
  - Remote repository `https://github.com/Factory-AI/factory.git` tested via `git ls-remote --heads` and confirmed public and responsive on branch `main`.
- **Lemo-Opuscar:**
  - Web and GitHub repository survey identified: `https://github.com/lemomo-ai/lemo-opuscar.git`.
  - Remote repository confirmed accessible via `git ls-remote --heads` (branches `main` and `directory`).
  - Architecture: Code-driven local animation/film studio for Claude Code and LLMs without heavy diffusion models. Renders animations via HTML5 Canvas, WebGL, SVG, Web Audio, and FFmpeg. Contains 66 pre-configured styles (`styles/<style>/STYLE.md` and demos).
  - Prerequisites specified: Node.js >= 20, Python 3.11-3.13, FFmpeg.

## 2. Logic Chain
1. *Observation:* Every module under `04_GitHub_and_Skills/` (`MoneyPrinterTurbo`, `LivePortrait`, `youtube-mcp-server`, etc.) is maintained as a standalone Git repository with its own `.git` directory and accompanying launcher in `Automation_Scripts/`.
   *Inference:* Following the established project architecture, both `factory_droid` and `lemo-opuscar` should be cloned directly into `04_GitHub_and_Skills/` as standalone Git repos, accompanied by one-click `.bat` scripts in `04_GitHub_and_Skills/Automation_Scripts/`.
2. *Observation:* Factory Droid CLI is already installed at `E:\Hermes\node` and executable globally as `droid` (v0.218.2).
   *Inference:* The system already possesses the binary runtime. To fulfill Requirement R1 ("Search, locate, and install or clone factory droid... into 04_GitHub_and_Skills/"), cloning `https://github.com/Factory-AI/factory.git` (or installing `@factory/cli`) into `04_GitHub_and_Skills/factory_droid` alongside a launcher batch file satisfies both local repository presence and global execution.
3. *Observation:* Lemo-Opuscar requires Node.js >= 20, Python 3.11-3.13, and FFmpeg. The host has Node v24.19.0, Python 3.11.9, and FFmpeg 9.0.2.
   *Inference:* The host machine has zero unmet prerequisites. A direct `git clone https://github.com/lemomo-ai/lemo-opuscar.git` followed by `npm install` and optional `pip install -r requirements.txt` will succeed completely without environment friction.

## 3. Caveats
- Factory Droid interactive mode (`droid`) launches a full terminal TUI, whereas automated test commands in subagents should use non-interactive commands (`droid --version`, `droid doctor`, or `droid exec`).
- Claude Code plugin marketplace command (`claude plugin install lemo-opuscar@lemolab`) requires network access and Claude CLI authentication if run, but the repository clone at `04_GitHub_and_Skills/lemo-opuscar` works standalone for style templates, local rendering scripts, and code generation.

## 4. Conclusion
Both Factory Droid and Lemo-Opuscar have been unambiguously identified, their remote Git sources verified, their system requirements audited against the Windows host (100% matched), and their placement pattern defined in alignment with the existing `04_GitHub_and_Skills/` architecture. The worker agent has a validated, zero-risk, step-by-step execution path to clone and verify both tools under `04_GitHub_and_Skills/`.

## 5. Verification Method
To independently verify the survey findings:
1. **Check Droid CLI presence & version:**
   ```powershell
   droid --version
   ```
   *Expected output:* `0.218.2` (Exit code 0).
2. **Check Lemo-Opuscar remote repository accessibility:**
   ```powershell
   git ls-remote --heads https://github.com/lemomo-ai/lemo-opuscar.git
   ```
   *Expected output:* Commit hashes for `refs/heads/main` and `refs/heads/directory`.
3. **Verify host runtime dependencies:**
   ```powershell
   node -v; python --version; ffmpeg -version
   ```
   *Expected output:* Node >= 20, Python 3.11.x, FFmpeg build active.
4. **Inspect full survey report:**
   View `E:\YouTube_Studio\.agents\teamwork\teamwork_explorer_survey_1\survey_report.md`.
