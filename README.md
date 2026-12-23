# Nightcrew — TypeScript Strict-Mode Night Crew
A review-first TypeScript migration assistant for small, trusted TypeScript source trees. Built with Node and Future AGI Omega. The included demo uses deterministic rules.

## Run in PowerShell
Use Node 24+ (tested on 26). From the project directory run

    npm.cmd ci --ignore-scripts
    npm.cmd start
    Start-Process runs/demo/index.html
    npm.cmd test

The bundled workspace already has dependencies. The zip contains source only. A completed shift stays completed. Set a new SHIFT to repeat.

## Plan and architecture
1. Omega dispatches the planner to count explicit any nodes with the TypeScript AST and order files by count.
2. The converter proposes removal of redundant literal annotations, or asks an optional chat model for a full replacement.
3. The verifier checks for remaining any, suppression directives, changed transpiled JavaScript and strict compilation across the tree with that single proposal in memory. Verified candidates are stored by ID in runs/<shift>. Inspect the HTML report and manually apply selected changes, then run project tests and the actual project build together.
4. Each stage atomically replaces state.json before dispatching the next event. An interrupted stage can repeat. Completed stages resume from the checkpoint. Use one process per shift.

## Pull the plug
    $env:SHIFT="recovery1"
    $env:STOP_AFTER="Converter"
    npm.cmd start
    Remove-Item Env:STOP_AFTER
    npm.cmd start
    Get-Content runs/recovery1/events.log

Exit 75 is intentional. Look for Resuming verify. For a live interruption use Ctrl+C while monitoring, then repeat the same command.

## Six-hour monitor
    $env:TARGET="C:\path\to\src"
    $env:SHIFT="overnight1"
    npm.cmd run night

Keep the terminal and machine awake. This scans every five minutes for six hours of wall time and skips unchanged files already reviewed. Downtime counts toward the deadline. Check timestamps before claiming continuous operation. Transient errors retry every minute. The demo alone offers little work after the initial scan.

## Optional AI
Copy .env.example to .env, set NIGHTCREW_AI=1 and MODEL to an available model and run node --env-file=.env crew.mjs --night. Only use a trusted endpoint. Explicitly enabling AI authorizes transmission of entire selected files. Runs contain source and paths. Do not publish them without review.

## Scope and submission
Checks use a fixed ES2022/Bundler configuration, independent of tsconfig. Only .ts files are scanned, excluding declarations. This does not prove type soundness or prevent implicit any. No commands from generated code run. Source is never modified. Changes are assessed independently. Use a fresh shift after changing dependencies.
Before submission use Tirion for real development and record it, test a live model, run a genuine unattended shift, publish a reviewed repository, connect SonarQube Cloud and verify the main branch gate. Include a reviewed run log, a demo under three minutes showing recovery and the requested feedback. No sponsor certification is implied.

## Evidence and integration modes

Run each example from the project root in a fresh PowerShell session. Choose a unique SHIFT each time. The event handlers use the installed Omega Core package and local JSON checkpoints. For the Windows CLI, the worker owns a named pipe until it exits. Workers started before this change do not own that lock. Never start a second writer for an active shift.

    $env:TARGET='examples/billing'
    $env:SHIFT='billing-review'
    $env:TIRION_SCAN='1'
    npm.cmd start

TIRION_SCAN=1 requires the installed Tirion CLI. It scans the target before planning and scans staged proposals before acceptance. A failed scan blocks progress or flags the file. Set TIRION_BIN for a nonstandard scanner path. Pending files are untrusted.

### Explicitly approved synthetic generation only

This command uses a configured provider and may incur costs. Only run with prior permission. It sends a fixed synthetic counter prompt from a new temporary directory, denies tools and refuses any other sample. It does not send the target tree. The Windows integration expects Tirion in AppData/Local/Programs/tirion.

    $env:TARGET='examples/counter'
    $env:SHIFT='counter-review'
    node crew.mjs --approved-synthetic-counter

For manually generated drafts, set TIRION_DRAFTS to a local folder of <id>.ts files keyed by the SHA-256 of the relative filename, a null byte and original source. Use the IDs from a previous shift. Missing drafts retain the original and go to review.

### Local coverage and main-branch analysis

On Windows with Node 26 and the locked dependencies available, run

    npm.cmd run typecheck
    npm.cmd run coverage

The coverage command runs both test entry points with Node's V8 collector,
including worker subprocesses. It validates line records for crew.mjs,
quality.mjs, scripts/counter.mjs and scripts/audit.mjs before writing
coverage/lcov.info. The TypeScript scaffold and other source files are
outside this local measurement. SonarQube Cloud calculates its own metrics.
Use a successful run only. Failed runs can leave an earlier report on disk.

The workflow for [Shriram-RZ/nightcrew](https://github.com/Shriram-RZ/nightcrew)
tests pull requests to main without exposing the scanner token. Only pushes
to main run the scanner and wait for the gate. A PR test result cannot
establish a passing main gate.

After authorization, import the GitHub repository in SonarQube Cloud,
confirm main as the primary branch and select CI analysis. Disable automatic
analysis under Administration > Analysis Method. In GitHub Settings >
Secrets and variables > Actions, configure repository variables
SONAR_ORGANIZATION and SONAR_PROJECT_KEY using the exact imported keys.
Enable secretless analysis for GitHub Actions in the SonarQube organization
under Administration > Organization settings > Analysis. Only the main
scan job can request an OIDC identity. It downloads the verified run's LCOV
artifact and obtains a short-lived project token. No stored Sonar token is
required. The default
configuration targets the EU region. For US or AU, set sonar.region to
us or au in sonar-project.properties before use. Check that the dashboard
shows the expected commit, indexed .mjs files, imported coverage and
the actual gate result.

### Offline SonarQube evidence

Offline import only. Set SONAR_PROJECT to the project key and SONAR_ISSUES to a saved issues/search JSON response. Paths must be relative to the project root. Matching open issues move files up the queue. Use a new shift after changing the export. The optional SONAR_GATE file combines projectKey, branch, analysisId, analysis (key and revision) and quality (the projectStatus response). Set SONAR_REVISION to the expected 40-character Git commit. The report labels an imported OK only when identifiers match. A manually assembled file cannot authenticate the dashboard or establish that an uncommitted candidate passed. No automatic merge exists.

### Evidence checks

    node scripts/recovery.mjs
    node scripts/audit.mjs YOUR_SHIFT

The recovery test kills only its own child after staging and checks restart without repeating that conversion. The audit reads UTC events and flags gaps over 330 seconds, restarts and short runs. Add --watch to wait for completion and snapshot files with SHA-256 hashes. Evidence is private by default. Review all paths, source and logs before sharing. See submission/DRAFT.md for the demo and feedback drafts.

## Omega scaffold
The CLI runs directly on Node using Omega Core. It does not enforce the Studio sandbox. Keep AI disabled under the current offline policy. Local checkpoints contain source code. The original scaffold runs with npm.cmd run quickstart.

# My Night Shift

Generated by `omega init`.

Run it: `npm install && omega dev` (`omega dev` opens Studio in your browser, or prints a link to open).

## Install

```bash
npm install
```



## Run

```bash
npm install
npm run quickstart
npm run typecheck
omega validate --spec omega.agent.json --json
omega workflow validate omega.workflow.json --json
```

`omega run` executes the spec against the declarations in `omega.capabilities.json`; `npm run quickstart`
runs the same agent through the SDK with the real implementations in `tools.ts`. Replace a stub in
`tools.ts` and delete its entry from `omega.capabilities.json` to move a capability from declared
to implemented.

Model id: `echo`.

## What Was Created

- `omega.agent.json`: portable agent spec for `my-night-shift`.
- `omega.capabilities.json`: declares the tools and skills the spec references, so `omega run` can execute this project. The tools are stubs; they return a receipt marked `stubbed` and never do real work.
- `omega.workflow.json`: executable workflow graph.
- `omega.blueprint.json`: visual Builder graph.
- `omega.eval.json`: first deterministic eval suite.
- `omega.simulation.json`: first operator rehearsal.
- `.omega/first-run.json`: generated first-run proof posture for the model credential and the sandbox.
- `.omega/first-run-evidence.json`: local evidence packet for credential availability and trace/eval/simulation/release receipt refs.
- `.omega/framework/my-night-shift/omega.framework.json`: portable framework bundle with release command plan.
- `quickstart.ts`: runnable local app entrypoint.
- `tools.ts`: generated tool stubs with evidence and approval annotations.
- `skills.ts`: generated skill manifests for every skill the spec declares.
- `scripts/check-scaffold.ts`: release guard that fails while generated tool stubs remain.

The scaffold is generated from the brief, so tools, skills, memory policy, approval flow, sandbox posture, tool contracts, and first proof cases are already shaped around the intended job.

## Release

Needed only before you deploy, not to try the agent. Check what is still missing:

```bash
omega first-run status --json
omega framework check .omega/framework/my-night-shift/omega.framework.json --json
omega framework commands .omega/framework/my-night-shift/omega.framework.json --script
```

After a workflow run, an eval and a simulation, record their ids. Replace `trace_id`, `eval_id`, `simulation_id` and `release_id` with yours; never pass a credential as an id:

```bash
omega first-run evidence --workflow-run trace_id --eval-result eval_id --simulation-result simulation_id --release release_id --json
```

`omega first-run status` lists each deploy check and what is still missing.

## First Run Posture

Score: 71%

- Model Credential: ready. Set the model secret before switching from the echo model to a hosted one.
- Sandbox Posture: blocked. Fix: install Docker and re-run omega init (without --sandbox local), which then writes a docker sandbox, or opt in to full network by setting "network": "full" in omega.agent.json.
- Trace Path: ready. Run the workflow with streaming enabled and keep the emitted run id for review.
- Proof Gates: ready. Run eval, simulation, and workflow checks before release promotion.
- Release Packet: needs_review. Create a development release only after first-run evidence is captured and .omega/framework/my-night-shift/omega.framework.json passes.

## Sandbox

`omega dev` and `omega run` work now. Only the agent's shell commands can't run on this host.

One cause and one fix for each sandbox, safest first for this host. A fix that re-runs `omega init` needs `--force`, which rewrites the generated files, so commit or copy your edits first. Run it in this folder.

- **none**: the agent gets no shell commands at all. Fix: re-run `omega init --sandbox none --force`.
- **remote** (E2B or Daytona): runs the agent's shell commands in a remote sandbox from that provider, with full network; the agent's commands and the files they touch go to that provider. It needs an API key. Fix: in the shell you run `omega` from, read the key with the input hidden (paste it at the prompt and press Enter), then check it is set without showing it. In bash, type `read -rsp 'E2B_API_KEY: ' E2B_API_KEY && export E2B_API_KEY`, then `[ -n "$E2B_API_KEY" ] && echo 'E2B_API_KEY is set' || echo 'E2B_API_KEY is not set'`. In zsh, type `read -rs E2B_API_KEY'?E2B_API_KEY: ' && export E2B_API_KEY`, then `[ -n "$E2B_API_KEY" ] && echo 'E2B_API_KEY is set' || echo 'E2B_API_KEY is not set'`. In fish, type `read -s -x -P 'E2B_API_KEY: ' E2B_API_KEY`, then `test -n "$E2B_API_KEY"; and echo 'E2B_API_KEY is set'; or echo 'E2B_API_KEY is not set'`. In PowerShell 7.1 or later, type `$env:E2B_API_KEY = Read-Host -MaskInput -Prompt 'E2B_API_KEY'`, then `if ($env:E2B_API_KEY) { 'E2B_API_KEY is set' } else { 'E2B_API_KEY is not set' }`. In other shells, set and export the variable using your shell's hidden-input prompt. Keep the key off the command line. Then re-run `omega init --sandbox remote --sandbox-provider e2b --force`.
- **docker**: Docker is not installed. Fix: install Docker, then re-run `omega init --force`.
- **local, full network**: no isolation on this host: the agent's shell commands run as you, can read and change your files and reach any host. The sandbox asks no approval before a command runs; it checks only the `commandAllowlist` in `omega.agent.json`, and an interpreter on that list, such as `node`, can run any code you can. Fix: set `"network": "full"` in `omega.agent.json`. No re-run.
- **local** (what `omega init` wrote): no network confinement mechanism on Windows. Fix: none on this host; pick another sandbox above.

<details><summary>The full line omega init wrote</summary>

Sandbox: local, network none cannot be enforced on this host (no network confinement mechanism on Windows), so its shell commands will be refused. Fix: install Docker and re-run omega init (without --sandbox local), which then writes a docker sandbox, or opt in to full network by setting "network": "full" in omega.agent.json

</details>

## Lifecycle Workplan

- Create: ready. Spec and workflow validate without blocking first-run issues
- Connect: needs_review. Credentials, sandbox, and capability authority are reviewable
- Prove: ready. Proof receipts exist or carry reviewed disposition
- Operate: ready. Workflow/run trace receipt exists
- Learn: ready. Learning signals remain supervised or explicitly disabled
- Ship: needs_review. Development release record exists and production promotion remains gated


