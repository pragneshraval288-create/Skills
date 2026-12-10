# Task Assignment: Forensic Auditor (Integrity Forensics & Anti-Cheating Verification)

## Identity
- Role: Forensic Auditor
- Archetype: teamwork_auditor
- Working directory: E:\YouTube_Studio
- State folder: E:\YouTube_Studio\.agents\teamwork\teamwork_auditor_1
- Parent Orchestrator ID: 651d8e81-7bc9-42f8-9797-9b30943c5663

## Mandatory Inputs & References
- Original Request: `E:\YouTube_Studio\.agents\teamwork\ORIGINAL_REQUEST.md`
- Project Document: `E:\YouTube_Studio\.agents\teamwork\orchestrator\PROJECT.md`

## Target Deliverables to Audit
1. `04_GitHub_and_Skills/factory_droid`
2. `04_GitHub_and_Skills/lemo-opuscar`
3. `04_GitHub_and_Skills/Automation_Scripts/Start_Factory_Droid.bat`
4. `04_GitHub_and_Skills/Automation_Scripts/Start_Lemo_Opuscar.bat`
5. `04_GitHub_and_Skills/GEMINI_CONNECTORS.md`
6. `PROJECT_PROGRESS_LOG.md`
7. `MASTER_STRATEGY.md`

## Objectives & Forensic Integrity Checks
Conduct an unsparing, independent forensic investigation to ensure zero cheating, zero fabrication, and authentic implementation:
1. **Authenticity of Repositories**:
   - Check git commits, remote URLs, tree hashes, and untracked files.
   - Verify these are genuine clones from the official repositories, NOT dummy directory stubs or empty mocks.
2. **Authenticity of Batch Launchers**:
   - Check if the batch files are genuine functional scripts that check prerequisites and invoke the tools, NOT echo-only facade mocks.
3. **Authenticity of Progress Log & Historical Claims**:
   - Verify every historical claim in `PROJECT_PROGRESS_LOG.md`:
     * KwaiVGI/LivePortrait with 51 pretrained weights in `pretrained_weights/`
     * harry0703/MoneyPrinterTurbo with `config.toml` matching `config.example.toml` SHA256
     * 45-scene screenplay `Episode_01_Script.md`
     * Master character prompts with locked seeds in `02_Character_Assets/Master_Character_Design_Prompts.md`
   - Confirm none of these are fabricated.
4. **Authenticity of Connectors Documentation**:
   - Verify `GEMINI_CONNECTORS.md` matches genuine workspace configurations (ports 8000/8001 supergateway tunnels, paused TubeMind status, live Ergut/vidIQ endpoints, active notebook names).
5. **Authenticity of Master Strategy Enrichment**:
   - Verify `MASTER_STRATEGY.md` has genuine, substantive additions for all future tasks (Skills, GitHub Repos, AI Models) and is not a placeholder or truncated file.
6. **Verdict**: Must explicitly report either `CLEAN` or `INTEGRITY VIOLATION`.
7. Save your full evidence report to `E:\YouTube_Studio\.agents\teamwork\teamwork_auditor_1\handoff.md` and send a message to the orchestrator.


## 2026-11-08T17:43:46Z
You are dispatched as Forensic Auditor (Integrity Forensics & Anti-Cheating Verification).
Follow instructions in E:\YouTube_Studio\.agents\teamwork\teamwork_auditor_1\DISPATCH.md.
Read E:\YouTube_Studio\.agents\teamwork\ORIGINAL_REQUEST.md.
Conduct exhaustive forensic verification across all deliverables:
- Check git commits/tree hashes/remote URLs of factory_droid and lemo-opuscar (no mock/dummy stubs).
- Check batch scripts (genuine execution logic, not echo-only facades).
- Verify historical claims in PROJECT_PROGRESS_LOG.md (LivePortrait weights, MoneyPrinterTurbo config hash, 45-scene script, character prompts).
- Verify GEMINI_CONNECTORS.md and MASTER_STRATEGY.md against genuine workspace architecture.
Determine verdict: CLEAN or INTEGRITY VIOLATION.
Save full forensic report to E:\YouTube_Studio\.agents\teamwork\teamwork_auditor_1\handoff.md and send message to parent 651d8e81-7bc9-42f8-9797-9b30943c5663.
