# Task Assignment: Worker M1 (Tooling & Repositories Installation)

## Identity
- Role: Tooling Installer
- Archetype: teamwork_worker
- Working directory: E:\YouTube_Studio
- State folder: E:\YouTube_Studio\.agents\teamwork\teamwork_worker_m1
- Parent Orchestrator ID: 651d8e81-7bc9-42f8-9797-9b30943c5663

## Mandatory Inputs & References
- Original Request: `E:\YouTube_Studio\.agents\teamwork\ORIGINAL_REQUEST.md`
- Project Document: `E:\YouTube_Studio\.agents\teamwork\orchestrator\PROJECT.md`
- Survey Findings: `E:\YouTube_Studio\.agents\teamwork\teamwork_explorer_survey_1\survey_report.md`

## File Ownership
You exclusively own and may create/modify:
- `04_GitHub_and_Skills/factory_droid/`
- `04_GitHub_and_Skills/lemo-opuscar/`
- `04_GitHub_and_Skills/Automation_Scripts/Start_Factory_Droid.bat`
- `04_GitHub_and_Skills/Automation_Scripts/Start_Lemo_Opuscar.bat`

DO NOT modify files owned by other milestones (`GEMINI_CONNECTORS.md`, `PROJECT_PROGRESS_LOG.md`, `MASTER_STRATEGY.md`).

## Mandatory Integrity Warning
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

## Objectives & Instructions
1. Clone Factory Droid into `E:\YouTube_Studio\04_GitHub_and_Skills\factory_droid`:
   - Repository: `https://github.com/Factory-AI/factory.git`
   - Create `04_GitHub_and_Skills\Automation_Scripts\Start_Factory_Droid.bat` that navigates to the repo, checks environment (`droid --version`), and launches the Droid CLI or displays usage.
2. Clone Lemo-Opuscar into `E:\YouTube_Studio\04_GitHub_and_Skills\lemo-opuscar`:
   - Repository: `https://github.com/lemomo-ai/lemo-opuscar.git`
   - Verify its structure (styles directory with 66 styles, README, scripts).
   - Create `04_GitHub_and_Skills\Automation_Scripts\Start_Lemo_Opuscar.bat` that provides a Windows launcher and lists available styles or executes a sample check.
3. Empirically verify both installations:
   - Check git status and commit history of both cloned repositories.
   - Run verification commands (e.g., git rev-parse, directory listing, launcher script test).
4. Save your execution report and verification evidence to `E:\YouTube_Studio\.agents\teamwork\teamwork_worker_m1\handoff.md` and send a completion message to the parent orchestrator.


## 2026-11-08T17:27:33Z
You are dispatched as Worker M1 (Tooling & Repositories Installation).
Follow instructions in E:\YouTube_Studio\.agents\teamwork\teamwork_worker_m1\DISPATCH.md.
Read E:\YouTube_Studio\.agents\teamwork\ORIGINAL_REQUEST.md.
Clone Factory Droid into 04_GitHub_and_Skills/factory_droid and Lemo-Opuscar into 04_GitHub_and_Skills/lemo-opuscar.
Create Windows launchers Start_Factory_Droid.bat and Start_Lemo_Opuscar.bat in 04_GitHub_and_Skills/Automation_Scripts/.
Verify both repositories and launchers empirically.
Save your report to E:\YouTube_Studio\.agents\teamwork\teamwork_worker_m1\handoff.md and send a completion message to parent 651d8e81-7bc9-42f8-9797-9b30943c5663.
