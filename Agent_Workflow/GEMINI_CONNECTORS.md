# Gemini Connectors, Remote MCPs & Active Notebooks Directory
**Production Infrastructure Document — E:\YT Production Studio (`Signal & Trace` / Legacy Shadowframe)**  
*Document Location: `04_GitHub_and_Skills/GEMINI_CONNECTORS.md`*  
*Target Environment: Google Gemini Advanced / Web + Local E:\YT Pipeline*  
*Last Updated: 2026-11-11*

---

## 1. Executive Architecture Overview

This document provides the authoritative operational inventory, architectural schematics, connection parameters, and security policies for all Google Gemini integrations utilized across the **Shadowframe / "Stories That Feel Real"** production ecosystem.

Because the local production station operates on a zero-subscription hardware baseline (Intel Core i5 6th Gen CPU, 8GB RAM, integrated graphics on Windows 10/11), heavy computational tasks are distributed through a **Hybrid AI Orchestration Architecture**:
1. **Google Native Cloud Integrations:** Direct OAuth connections for Google Workspace, Drive asset staging, YouTube data extraction, and 4x Google AI Pro Colab GPU runtimes (800 CCUs/month).
2. **Remote Cloud MCP Connectors:** Public HTTPS Model Context Protocol (MCP) endpoints registered in Gemini Web Custom Connectors (`gemini.google.com/customize/connectors`) for real-time market analytics, transcription, and YouTube packaging.
3. **Local Self-Hosted MCP Servers via Cloudflare Tunnels:** Local Node.js and Python MCP servers running on the laptop's `E:` drive, exposed securely as Streamable HTTP endpoints (`/mcp`) via `supergateway` and `cloudflared.exe` tunnels.
4. **Active Gemini Notebooks & Custom Gems:** Dedicated persistent knowledge workspaces governing viral hook design, retention cadence, and autonomous agent scripting.

```
                              ┌────────────────────────────────────────┐
                              │           Google Gemini Web            │
                              │     (Custom Connectors + Gems)         │
                              └───────┬───────────┬───────────┬────────┘
                                      │           │           │
                 ┌────────────────────┘           │           └────────────────────┐
                 ▼                                ▼                                ▼
  ┌─────────────────────────────┐  ┌─────────────────────────────┐  ┌─────────────────────────────┐
  │   Standard Connected Apps   │  │   Remote Cloud MCP Servers  │  │   Cloudflare Quick Tunnels  │
  ├─────────────────────────────┤  ├─────────────────────────────┤  ├─────────────────────────────┤
  │ • YouTube Extension         │  │ • vidIQ MCP (Active)        │  │ • Port 8000: trycloudflare  │
  │ • Google Workspace (Docs)   │  │ • TubeMind (Fallback mode)  │  │ • Port 8001: trycloudflare  │
  │ • Google Drive (Staging)    │  │ • YouTubeTranscriptAPI      │  └──────────────┬──────────────┘
  │ • GitHub Web Integration    │  │ • Ergut Cloudflare Worker   │                 │
  │ • Google Colab Cloud GPUs   │  │ • ShapelessAI MCP           │                 ▼
  └─────────────────────────────┘  │ • Outlierkit MCP            │  ┌─────────────────────────────┐
                                   │ • TubeLab MCP               │  │    Local Supergateway       │
                                   │ • TubeAlfred MCP            │  │ (stdio ➔ Streamable HTTP)   │
                                   └─────────────────────────────┘  └──────────────┬──────────────┘
                                                                                   │
                                                                                   ▼
                                                                    ┌─────────────────────────────┐
                                                                    │   Local E: Drive MCPs       │
                                                                    ├─────────────────────────────┤
                                                                    │ • mcp-server-youtube-transc │
                                                                    │ • server-filesystem (E:)    │
                                                                    │ • youtube-mcp-server        │
                                                                    │ • youtube_mcp               │
                                                                    │ • davinci-resolve-mcp       │
                                                                    │ • Pixelle-MCP               │
                                                                    └─────────────────────────────┘
```

---

## 2. Standard / Built-In Connected Apps & Cloud Extensions

These integrations operate natively inside the Google Gemini Web environment, authenticated via Google Account OAuth or integrated developer bridges.

| Connected App / Extension | Protocol / Transport | Auth Type | Production Role & Key Capabilities |
| :--- | :--- | :--- | :--- |
| **YouTube Extension** | Native Google Workspace Extension | Google Account OAuth | Invoked via `@YouTube` in Gemini chat. Performs instant search across competitor channels, retrieves real-time viewer comment sentiment, extracts video metadata, and parses live YouTube content without consuming third-party API quotas. |
| **Google Workspace** | Native Google Workspace Extension | Google Account OAuth | Invoked via `@Google Docs` / `@Gmail`. Directly drafts and updates long-form episode screenplays, formats multi-speaker dialogue scripts, and manages production schedules and team action items. |
| **Google Drive** | Native Google Workspace Extension | Google Account OAuth | Serves as the high-speed cloud staging repository between Google Colab GPU renders and local disk storage. Stores multi-angle character turnaround sheets, keyframe packs, and master render archives. Gemini directly inspects Drive folder hierarchies. |
| **GitHub Built-in Connector** | Gemini Web Integration | GitHub OAuth | Allows direct repository browsing, source code inspection, branch analysis, and pull request verification inside Gemini conversations without manual code pasting. |
| **Google Colab Cloud Integration** | Cloud GPU Jupyter Bridge | 4x Google AI Pro (800 CCUs/month) | Powers the heavy neural rendering workloads for Wan 2.1 (Image-to-Video), ComfyUI Animagine XL 3.1, LivePortrait GPU expression driving, and ToonCrafter keyframe in-betweening. Bridges render outputs directly to Google Drive. |

---

## 3. Remote / Cloud Custom MCP Connectors

Remote MCP servers provide direct HTTPS endpoints compliant with the Anthropic Model Context Protocol specification. They are registered inside Gemini Web by navigating to **Gemini Settings ➔ Extensions ➔ Custom Connectors ➔ Add Connector** and inputting the public HTTPS URL.

### 3.1 vidIQ MCP (Active)
- **Endpoint URL:** `https://mcp.vidiq.com/mcp`
- **Authentication / Setup:** vidIQ user OAuth. The free tier provides 150 monthly AI credits.
- **Operational Status:** `ACTIVE` (Verified compliant with Gemini Web streamable HTTP requirements).
- **Core Capabilities:**
  - `get_keyword_demand`: Calculates YouTube search volume, keyword demand score, and competition density.
  - `compute_outlier_score`: Analyzes competitor channels to identify outlier videos performing 3x to 20x above the channel baseline view velocity.
  - `viral_topic_discovery`: Uncovers trending narrative themes and search spikes in the USA English storytelling niche.
- **Pipeline Stage:** Phase 1 (Niche Research), Phase 8 (Packaging, SEO & Title Selection), Phase 9 (Post-Upload Diagnostics).
- **Gemini Invocation Example:**
  ```text
  @vidIQ MCP Check the keyword demand and competition score for the topic: "The Quiet Employee Who Finally Said No". Suggest 5 high-CTR title variations with Outlier potential for US viewers.
  ```

### 3.2 TubeMind YouTube Niche Consultant
- **Endpoint URL:** `https://tubemind.io/mcp`
- **Authentication / Setup:** TubeMind API Key.
- **Operational Status:** `PAUSED / REVIEW` (*"TubeMind's own connector is paused while YouTube reviews our API use"*).
- **Active Fallback Options:**
  1. *Primary Fallback:* Direct Web Application Interface at `https://tubemind.io/dashboard`.
  2. *Secondary Fallback:* Custom n8n workflow webhook using the TubeMind REST API (`https://tubemind.io/api/v1/niche-analysis`).
  3. *Tertiary Fallback:* Alternate MCP `TubeLab MCP` (`https://public-api.tubelab.net/mcp`) for high-RPM niche tracking.
- **Core Capabilities:** Niche saturation modeling, RPM yield estimation, audience retention curve forecasting, and white-space gap analysis.
- **Pipeline Stage:** Phase 1 (Content Pillar Validation & Competitive Positioning).

### 3.3 YouTubeTranscriptAPI MCP
- **Endpoint URL:** `https://youtubetranscriptapi.com/mcp`
- **Authentication / Setup:** 100 free API credits allocated upon initial sign-in.
- **Operational Status:** `ACTIVE`.
- **Core Capabilities:**
  - `fetch_full_transcript`: Instantly scrapes complete English closed captions with millisecond timestamps from any public YouTube video.
  - `list_latest_uploads`: Pulls metadata and upload history for up to 100 recent videos for any competitor channel.
  - `transcript_semantic_search`: Searches inside competitor video catalogs for specific narrative twists, hooks, and plot structures.
- **Pipeline Stage:** Phase 1 (Competitor Script Analysis) and Phase 2 (Pacing & Retention Benchmarking).
- **Gemini Invocation Example:**
  ```text
  @YouTubeTranscriptAPI Extract the full transcript and timestamp pacing for video URL https://www.youtube.com/watch?v=EXAMPLE. Analyze the opening 15-second hook and break down where the first story tension occurs.
  ```

### 3.4 YouTube Transcript Remote (Ergut Cloudflare Worker)
- **Endpoint URL:** `https://youtube-transcript-mcp.ergut.workers.dev/mcp`
- **Authentication / Setup:** 100% Free, open-source serverless deployment hosted on Cloudflare Workers. Requires zero API keys and zero authentication.
- **Operational Status:** `ACTIVE / UNLIMITED`.
- **Core Capabilities:**
  - High-concurrency transcript fetching for YouTube Shorts (vertical 30-60s) and long-form videos without quota restrictions.
  - Formats raw subtitle XML/VTT into clean markdown dialogue text ready for Gemini analysis.
- **Pipeline Stage:** Rapid competitor script mining, dialogue structure extraction, and viral Shorts pacing deconstruction.

### 3.5 ShapelessAI MCP
- **Endpoint URL:** `https://shapelessai.com/mcp`
- **Authentication / Setup:** ShapelessAI platform account authorization.
- **Operational Status:** `ACTIVE`.
- **Core Capabilities:**
  - `generate_optimized_metadata`: Generates high-retention titles, keyword-rich video descriptions, and natural timestamp chapters based on script text.
  - `create_channel_draft`: Directly posts video drafts to YouTube Studio via OAuth, pre-populating tags, categories, language settings, and scheduled release windows.
- **Pipeline Stage:** Phase 8 (High-CTR Packaging, Draft Staging & Scheduled YouTube Release).

### 3.6 Outlierkit MCP
- **Endpoint URL:** `https://outlierkit.com/mcp`
- **Authentication / Setup:** OutlierKit API connection.
- **Operational Status:** `ACTIVE`.
- **Core Capabilities:**
  - Identifies low-competition breakout keywords within the adult animation and workplace dilemma categories.
  - Detects anomaly videos across benchmark channels (e.g., Brewstew, Let Me Explain Studios, Psych2Go, Miming Stories) that achieve exponential view spikes compared to standard channel uploads.
- **Pipeline Stage:** Phase 1 (Niche Opportunity Mining) & Phase 8 (Thumbnail & Title Hook Optimization).

### 3.7 TubeLab MCP
- **Endpoint URL:** `https://public-api.tubelab.net/mcp`
- **Authentication / Setup:** TubeLab Public API key.
- **Operational Status:** `ACTIVE`.
- **Core Capabilities:**
  - Evaluates niche RPM profitability targeting US adult audiences (Ages 18-34).
  - Categorizes channel formats into scalable algorithmic clusters and tracks baseline CPM benchmarks.
- **Pipeline Stage:** Phase 1 (Financial Modeling & Pillar Selection).

### 3.8 TubeAlfred MCP
- **Endpoint URL:** `https://mcp.tubealfred.com/`
- **Authentication / Setup:** TubeAlfred token authentication.
- **Operational Status:** `ACTIVE`.
- **Core Capabilities:**
  - Competitor intelligence gathering and playlist retention breakdown.
  - Automated tracking of view velocity changes across top-performing faceless animation channels.
- **Pipeline Stage:** Phase 1 (Competitive Intelligence) & Phase 9 (Audience Growth Tracking).

---

## 4. Local Self-Hosted MCP Servers via Cloudflare Tunnels

To enable Google Gemini Web to interact directly with the local files, scripts, and video assets on the laptop's `E:` drive without paying for static public IP hosting, a **Supergateway + Cloudflare Quick Tunnel** bridge is deployed.

### 4.1 Architecture & Bridge Mechanics
1. **Local MCP Process (stdio):** The MCP server runs locally as a standard input/output (`stdio`) process in Node.js or Python.
2. **Supergateway Bridge:** `npx supergateway` wraps the stdio process and translates JSON-RPC messages into a Streamable HTTP SSE endpoint hosted on a local TCP port (`localhost:8000`, `localhost:8001`) with CORS enabled.
3. **Cloudflare Tunnel (`cloudflared.exe`):** Creates an outbound HTTPS tunnel to Cloudflare edge nodes, providing a temporary public URL (`https://<random-hash>.trycloudflare.com`).
4. **Gemini Web Registration:** The public tunnel URL with `/mcp` path is entered into Gemini's Custom Connectors box.

```
┌──────────────────┐      stdio       ┌──────────────────┐      HTTP       ┌──────────────────┐     HTTPS      ┌──────────────────┐
│  Node / Python   │ <──────────────> │   supergateway   │ <─────────────> │  cloudflared.exe │ <────────────> │  Gemini Web      │
│  MCP Server      │                  │   Port 8000/8001 │                 │  TryCloudflare   │                │  Custom Connect  │
└──────────────────┘                  └──────────────────┘                 └──────────────────┘                └──────────────────┘
```

---

### 4.2 Local Server Inventory

#### 1. YouTube Transcript MCP (`mcp-server-youtube-transcript` by kimtaeyoon83)
- **Local Directory:** `E:\YT\04_GitHub_and_Skills\MCP_Servers\mcp-server-youtube-transcript`
- **Runtime:** Node.js 18+ (TypeScript built into `dist/index.js`)
- **Assigned Local Port:** `8000`
- **Supergateway Command:**
  ```cmd
  npx supergateway --stdio "node E:/YT/04_GitHub_and_Skills/MCP_Servers/mcp-server-youtube-transcript/dist/index.js" --port 8000 --outputTransport streamableHttp --streamableHttpPath /mcp --cors
  ```
- **Cloudflare Tunnel Command:**
  ```cmd
  cloudflared.exe tunnel --url http://localhost:8000
  ```
- **Gemini Web Connector URL:** `https://<tunnel-hash-8000>.trycloudflare.com/mcp`
- **Key Capabilities:**
  - Unlimited subtitle extraction and video timestamp retrieval without requiring a YouTube Data API v3 key.
  - Zero quota consumption against Google Cloud thresholds.
- **Pipeline Stage:** Phase 1 (Competitor Script Analysis) & Phase 2 (Pacing Structure).

#### 2. Secure Filesystem Server (`@modelcontextprotocol/server-filesystem`)
- **Target Root Directory:** `E:\YT`
- **Runtime:** Node.js via `npx`
- **Assigned Local Port:** `8001`
- **Supergateway Command:**
  ```cmd
  npx supergateway --stdio "npx -y @modelcontextprotocol/server-filesystem E:/YT" --port 8001 --outputTransport streamableHttp --streamableHttpPath /mcp --cors
  ```
- **Cloudflare Tunnel Command:**
  ```cmd
  cloudflared.exe tunnel --url http://localhost:8001
  ```
- **Gemini Web Connector URL:** `https://<tunnel-hash-8001>.trycloudflare.com/mcp`
- **Key Capabilities:**
  - Grants Google Gemini Web direct, secure read/write access to the entire `E:\YT` workspace.
  - Gemini can read research PDFs, inspect screenplay drafts, read character prompt sheets, and directly write finalized scene scripts into `01_Research_and_Docs/Video_Scripts/`.
- **Pipeline Stage:** Universal across Phases 1 through 9.

#### 3. YouTube Channel Automation MCP (`youtube-mcp-server` by pauling-ai)
- **Local Directory:** `E:\YT\04_GitHub_and_Skills\MCP_Servers\youtube-mcp-server`
- **Runtime:** Python (`pip install -e .` with virtual environment)
- **Launch Command:** `python -m youtube_mcp_server` (configured in `mcp_config.json`)
- **Key Capabilities:**
  - 40+ production tools wrapping YouTube Data API v3, Analytics API, and Reporting API.
  - Automated video metadata updates, playlist management, community comment moderation, and audience retention report pulls.
- **Pipeline Stage:** Phase 8 (Channel Staging) & Phase 9 (Performance Monitoring).

#### 4. Competitor & Comment Mining MCP (`youtube_mcp` by glonorce)
- **Local Directory:** `E:\YT\04_GitHub_and_Skills\MCP_Servers\youtube_mcp`
- **Runtime:** Python / uv package manager
- **Key Capabilities:**
  - High-efficiency competitor channel scraping and comment sentiment analysis designed specifically to stay within Google Cloud's free 10,000 units/day quota.
- **Pipeline Stage:** Phase 1 (Niche Research) & Phase 9 (Viewer Feedback Analysis).

#### 5. DaVinci Resolve Editing Automation MCP (`davinci-resolve-mcp` by samuelgursky)
- **Local Directory:** `E:\YT\04_GitHub_and_Skills\MCP_Servers\davinci-resolve-mcp`
- **Runtime:** Python / Lua DaVinci Resolve Studio API bridge
- **Key Capabilities:**
  - Prompt-assisted timeline assembly in DaVinci Resolve.
  - Automates 10-second scene cutdowns, imports raw MP4 animations from `03_Production_Media/Raw_Videos/`, layers audio stems, aligns subtitle tracks, and applies the custom Ufotable Teal-Amber color grading LUT.
- **Pipeline Stage:** Phase 7 (Timeline Assembly & Mastering).

#### 6. Pixelle Multi-Agent Media MCP (`Pixelle-MCP` by AIDC-AI)
- **Local Directory:** `E:\YT\04_GitHub_and_Skills\MCP_Servers\Pixelle-MCP`
- **Runtime:** Python / FastAPI / React elements
- **Key Capabilities:**
  - Generates modular multi-agent visual workflows, coordinating prompt generation, visual asset validation, and slide mockups.
- **Pipeline Stage:** Phase 5 (Character & Prop Generation) & Phase 8 (Thumbnail Mockups).

---

### 4.3 One-Click Windows Launcher Script

The automated dual-server, dual-tunnel launcher is located at:  
`E:\YT\04_GitHub_and_Skills\Automation_Scripts\Start_YouTube_MCP.bat`

```bat
@echo off
cd /d "E:\YT\04_GitHub_and_Skills\MCP_Servers"
start "YouTube Transcript MCP (Port 8000)" cmd /k npx supergateway --stdio "node E:/YT/04_GitHub_and_Skills/MCP_Servers/mcp-server-youtube-transcript/dist/index.js" --port 8000 --outputTransport streamableHttp --streamableHttpPath /mcp --cors
start "YouTube E-Drive Files MCP (Port 8001)" cmd /k npx supergateway --stdio "npx -y @modelcontextprotocol/server-filesystem E:/YT" --port 8001 --outputTransport streamableHttp --streamableHttpPath /mcp --cors
timeout /t 4
start "Tunnel 8000 (Transcript)" cmd /k cloudflared.exe tunnel --url http://localhost:8000
start "Tunnel 8001 (E-Drive)" cmd /k cloudflared.exe tunnel --url http://localhost:8001
```

#### Step-by-Step Execution Guide:
1. Double-click `Start_YouTube_MCP.bat`.
2. Four terminal windows will launch:
   - Window 1: Supergateway on Port 8000 (Transcript Server)
   - Window 2: Supergateway on Port 8001 (Filesystem Server)
   - Window 3: Cloudflare Tunnel for Port 8000
   - Window 4: Cloudflare Tunnel for Port 8001
3. In Window 3, locate the line: `Your quick Tunnel has been created! URL: https://<hash-8000>.trycloudflare.com`.
4. In Window 4, locate the line: `Your quick Tunnel has been created! URL: https://<hash-8001>.trycloudflare.com`.
5. Open Google Gemini Web (`gemini.google.com`).
6. Navigate to **Settings ➔ Extensions ➔ Custom Connectors**.
7. Add the two connectors:
   - Name: `Local Transcript MCP` ➔ URL: `https://<hash-8000>.trycloudflare.com/mcp`
   - Name: `E-Drive Filesystem MCP` ➔ URL: `https://<hash-8001>.trycloudflare.com/mcp`
8. In any Gemini chat prompt, test with:
   ```text
   @E-Drive Filesystem MCP List the files in E:\YT\01_Research_and_Docs\Video_Scripts
   ```

---

## 5. Active Gemini Notebooks & Custom Gems

Two primary specialized Gemini workspaces govern the creative, structural, and automation operations of the channel.

### 5.1 "Faceless AI YouTube Shorts Blueprint"
- **Platform:** Google Gemini Custom Gem & Project Workspace (NotebookLM Bridge).
- **Core Specialization:**
  - 0-5 second fatal hook formulation designed to stop mobile feed scrolling immediately.
  - Implementation of the Kuku FM TV / Pocket FM 5-step retention loop: Hook ➔ Micro-Conflict ➔ Escalation ➔ False Resolution ➔ Cliffhanger.
  - Vertical 9:16 scene breakdown and kinetic subtitles alignment.
  - High-CTR title ideation across curiosity, betrayal, and workplace dilemma angles.
  - Script condensation turning 7-minute long-form screenplays into 30-50 second viral Shorts.
- **Embedded Knowledge & Grounding Context:**
  - `01_Research_and_Docs/Niche_Research/Channel_Strategy_and_10_Stories.md` (Channel pillars and 10 initial episode concepts).
  - `YouTube Channel banane ke Prompts.txt` (10 battle-tested creator prompts).
  - `02_Character_Assets/Episode_01_Character_Prompts.md` (Demon Slayer / Ufotable aesthetic rules).
- **Production Pipeline Stage:** Phase 1 (Hook Ideation) & Phase 8 (Viral Shorts Cutdowns).

### 5.2 "The Hermes AI Agent Automation ..."
- **Platform:** Google Gemini Autonomous Agent Workspace (bridged to local `E:\Hermes` runtime).
- **Core Specialization:**
  - Autonomous task orchestration, script verification, and automated PowerShell/Batch file generation.
  - Synchronization between local disk directories (`02_Character_Assets`, `03_Production_Media`) and cloud storage (Google Drive / Hugging Face).
  - Health supervision for local MCP processes and Cloudflare tunnels.
  - Headless execution of background tasks via autonomous agents (such as `factory-droid` CLI and `lemo-opuscar` multi-agent runner).
- **Embedded Knowledge & Grounding Context:**
  - `E:\Hermes\skills` automation definitions.
  - `04_GitHub_and_Skills\Automation_Scripts\` maintenance runbooks.
  - `04_GitHub_and_Skills\MCP_Servers\mcp_config.json` server profiles.
- **Production Pipeline Stage:** Continuous lifecycle management across Phases 4 through 9.

---

## 6. End-to-End Production Pipeline Integration

This matrix defines the exact connector, notebook, and tool mapping across every phase of the Shadowframe production lifecycle:

| Phase | Phase Name | Primary Gemini Connectors & Tools Used | Specific Operational Task |
| :---: | :--- | :--- | :--- |
| **Phase 1** | Niche Research & Strategy | vidIQ MCP, Outlierkit MCP, TubeLab MCP, "Faceless AI YouTube Shorts Blueprint" | Mine low-competition workplace betrayal topics, calculate Outlier scores, and validate US Tier 1 RPM potential. |
| **Phase 2** | Screenplay & Pacing | YouTubeTranscriptAPI, Ergut Cloudflare Worker, Google Workspace (Docs) | Extract top competitor scripts, deconstruct 10-second scene pacing, and write the 45-scene American English screenplay. |
| **Phase 3** | Character Concepts & Prompts | Secure Filesystem MCP, Google Drive | Read locked character seed definitions, anchor Ufotable cel-shaded styles, and generate prompt sheets. |
| **Phase 4** | Local Orchestration & MCPs | `Start_YouTube_MCP.bat`, Secure Filesystem MCP, Hermes AI Gem | Deploy dual Cloudflare tunnels, verify local MCP health, and stage Python/Node execution environments. |
| **Phase 5** | Image Generation & Keyframes | Secure Filesystem MCP, Pixelle-MCP, Google Drive, Colab GPU Bridge | Transfer 45 keyframe prompts to ComfyUI Animagine XL 3.1, generate 16:9 backgrounds, and extract FaceID crops. |
| **Phase 6** | Cloud Neural Motion Rendering | Google Drive, Colab GPU Bridge, Hermes AI Gem | Render 45 facial acting passes via LivePortrait GPU and cinematic camera pans via Wan 2.1 I2V. Ingest back to E: drive. |
| **Phase 7** | Voiceover, BGM & Assembly | Secure Filesystem MCP, davinci-resolve-mcp | Coordinate Edge-TTS / ElevenLabs multi-speaker narration, mix 40Hz suspense drones, and conform timeline in DaVinci Resolve. |
| **Phase 8** | High-CTR Packaging & Staging | vidIQ MCP, Outlierkit MCP, ShapelessAI MCP, Shorts Blueprint Gem | Generate 3 thumbnail variants (Ideogram 2.0), formulate high-CTR titles, produce 2 vertical Shorts, and stage draft to YouTube Studio. |
| **Phase 9** | Analytics & Scaling | youtube-mcp-server, youtube_mcp, vidIQ MCP, Hermes AI Gem | Monitor 48-hour retention curve, diagnose drop-off points, moderate comments, and accelerate Episode 02 pipeline. |

---

## 7. Security Parameters, Sandboxing & Best Practices

1. **Filesystem Boundary Sandboxing:**
   - The filesystem MCP server is strictly targeted to `E:\YT`.
   - Never run `@modelcontextprotocol/server-filesystem` against root drives (`C:\` or `E:\`) to prevent accidental path traversal, exposure of SSH keys, or modification of Windows operating system files.
2. **API Key & Credential Isolation:**
   - Never commit API keys (`YOUTUBE_API_KEY`, `ELEVENLABS_API_KEY`, `CLOUDFLARE_API_TOKEN`) into source repositories.
   - Keys must be loaded via local environment variables or private `.env` files referenced in `mcp_config.json`.
3. **Cloudflare Tunnel Ephemeral Hashes:**
   - The `trycloudflare.com` quick tunnels generate fresh, ephemeral URLs every time `Start_YouTube_MCP.bat` is executed.
   - If a tunnel terminal is closed or disconnected, Gemini Web will report a network error until the new tunnel URL is updated in the Gemini Custom Connectors settings.
   - For a persistent permanent URL, configure a named Cloudflare Tunnel with an authenticated Cloudflare Zero Trust account and a custom DNS domain.
4. **CORS & Localhost Binding:**
   - The `--cors` flag on `supergateway` is required for Gemini Web (originating from `https://gemini.google.com`) to communicate with the Streamable HTTP transport.
   - Supergateway binds locally to `localhost:8000` and `localhost:8001`, ensuring no unauthenticated traffic enters the local network outside of the encrypted Cloudflare tunnel.

---

## 8. Troubleshooting & Maintenance Runbook

| Symptom / Error | Root Cause | Immediate Remediation Step |
| :--- | :--- | :--- |
| **Gemini says: "Could not connect to custom connector"** | Cloudflare tunnel expired or terminal closed. | Re-run `Start_YouTube_MCP.bat`. Check Window 3 & 4 for the new `https://<hash>.trycloudflare.com` URL. Update the connector endpoint in Gemini Settings. |
| **Supergateway error: `Port 8000 already in use`** | A zombie Node.js or Supergateway process is still holding the port. | Run `Get-Process node, supergateway &#124; Stop-Process -Force` in PowerShell, then re-launch the batch script. |
| **TubeMind MCP returns: "API use paused"** | YouTube API compliance review on TubeMind's official endpoint. | Use the active fallback: TubeLab MCP (`https://public-api.tubelab.net/mcp`) or Ergut Cloudflare Worker for transcripts. |
| **Transcript scraping fails with `429 Too Many Requests`** | YouTube rate-limited the IP on remote public proxy. | Switch immediately to the local self-hosted transcript server on Port 8000 (`kimtaeyoon83`), which executes locally and bypasses rate limits. |
| **Filesystem MCP fails to read large video files** | Gemini context limit exceeded when attempting to inspect binary files. | Instruct Gemini to only inspect `.md`, `.txt`, `.json`, and directory listings. Ingest video files via local FFmpeg scripts rather than passing binary buffers to Gemini. |

---

*Authored by Shadowframe Production Engineering Team.*  
*Referenced in `MASTER_STRATEGY.md` and tracked in `PROJECT_PROGRESS_LOG.md`.*
