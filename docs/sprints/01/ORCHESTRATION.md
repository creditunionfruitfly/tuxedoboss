# Sprint 01 · The Velvet Paw

**Status at handoff** · Ready to launch. No sprint implementation is included in the baseline. The operator initiates the sprint from a local clone.

**Protected baseline** · [a57e2952736950bba2e5d4e624dc137622ae57b2](https://github.com/creditunionfruitfly/tuxedoboss/commit/a57e2952736950bba2e5d4e624dc137622ae57b2). It contains the full game specification and initial playable release. The follow-up handoff adds this packet and local coordination tools. Start from the latest inspected main that contains both. Do not reset the checkout to the earlier SHA.

### Launch from a fresh terminal

```sh
git clone https://github.com/creditunionfruitfly/tuxedoboss.git
cd tuxedoboss
codex "$(cat docs/sprints/01/KICKOFF.md)"
```

If already cloned, start in the repository root and use the last command alone. [KICKOFF.md](KICKOFF.md) is the whole prompt. The operator can also paste it into an interactive Codex CLI session. The same prompt resumes a run. Codex reads the current branch and local checkpoint before it makes changes. The ledger is a local coordination tool. It cannot launch workers or certify evidence by itself.

### Outcome

Replace the street-only Velvet Paw transaction with a real entrance, a small navigable club, a silent physical encounter, a receipt and a reliable exit. This is a test of the complete production pipeline at one address. The Boss remains the only employer. Alma can offer an exchange. Pip can deliver on Blackie’s behalf. The hat check must still be funny when walked around.

**Out of scope.** No new neighborhood, persistent account, full city survey, engine rewrite, further story reel, vendor spending, store release or change of repository. Retain the other 15 blocks and the High Hat route. A change to the deployment or signing workflow requires a demonstrated task dependency and review.

### 1. Establish the run

Master is the sole coordinator. On a fresh clone read the four documents, then inspect the following.

```sh
git rev-parse --show-toplevel
git remote get-url origin
git status --short --branch
git rev-parse HEAD
git merge-base --is-ancestor a57e2952736950bba2e5d4e624dc137622ae57b2 HEAD
node --version
npm --version
node scripts/sprint01.mjs status
```

Check the canonical origin and a clean starting tree. On a fresh clone from main with no existing sprint branch, run the next two commands. If the branch exists, resume the existing worktree and check its checkpoint. Preserve unrelated edits on other branches.

```sh
git switch -c sprint/01-velvet-paw
node scripts/sprint01.mjs init
```

A shallow clone may need the missing baseline history. Fetch that history through the normal Git remote before drawing ancestry conclusions. If the repository has advanced, record a short delta against the protected baseline. If the original checkout has unrelated work, leave it intact and use a clean worktree from the intended base. Never force an update to the owner’s branch.

The ignored integration directory `.talkie/01/` holds `checkpoint.json`, a short `RUN.md`, manifests and local captures. Record the source commit, actual machines, tools, mode of execution, evidence paths, worktree ownership and unresolved issues. Keep a sanitized summary in `docs/sprints/01/RESULTS.md` on the sprint branch for durable cross-machine review. The local checkpoint stays on this machine. A new clone must reconstruct state from commits and evidence, then rerun any unverifiable check.

### 2. Own the work

Master keeps the integration worktree. For each available lane create a topic branch in a sibling worktree from the exact accepted input commit. A typical first art assignment uses `git worktree add -b s01/look ../tuxedoboss-s01-look HEAD` from the integration worktree after contract acceptance. On resumption use `git worktree list` to find that worktree. Keep worktrees until their evidence and commits have been accepted. Workers never edit each other’s paths, the integration ledger, main or release settings.

Limit simultaneous workers to the actual capacity of the CLI and machine. For a 16 GB laptop, start with Master, Maestro and two implementation workers. Run one high-memory render, native build or full browser suite at a time. Maestro alone uses foreground Blender, Krita, GIMP and browser sessions. Schedule independent source, tests and design work while a GUI job runs. Queue requests with an owner, input SHA, application, operation, output path and validation check. If a tool is missing, complete unaffected work and document which output still needs that tool. Never describe an unavailable role as having run.

| Task | Owner → reviewer | Dependencies | Exclusive output and acceptance handoff |
| --- | --- | --- | --- |
| survey | Maestro → Master | None | Clean install, baseline fixtures, same-route captures, browser and DCC inventory, measured frame profile and missing-tool report. Store local evidence under `.talkie/01/survey/`. |
| contract | Master → Engine | survey | Commit `docs/sprints/01/CONTRACT.md` with IDs, units, event order, ownership, acceptance IDs and shared interface signatures. Freeze baseline captures. |
| script | Storyteller → Master | contract | `src/velvet/dialogue.js`, `tests/velvet-dialogue.test.mjs`. Alma’s reaction and two choices, silent fallback, party already served, closing time and re-entry. |
| corner | Environment → Animator | contract | `src/velvet/room.js`, `art/velvet/room/`, geometry fixtures. Establish address evidence, door transform, collision, coat check, counter, exit, lighting, occlusion and a passable bypass. |
| look | Artist → Maestro | contract | `art/velvet/blackie/`, `src/velvet/blackie.js`. A refined hero read, turntable, documented source and export recipe, budget report and compatible fallback. Request GUI exports through Maestro. |
| state | Engine → Storyteller | contract | `src/velvet/state.js`, `tests/velvet-state.test.mjs`. Pure room and encounter transitions, idempotent receipts, dispatch races, interruption and recovery. Export integration hooks without editing shared entry points. |
| pit | Composer → Storyteller | script | `src/velvet/cues.js`, `tests/velvet-cues.test.mjs`. Verified event-to-effect table, mute policy, bounded voices, source notes and silent timing test. |
| motion | Animator → Artist | state, corner, look | `src/velvet/motion.js`, `tests/velvet-motion.test.mjs`. Root/contact tracks, eccentric hat rack, safe landing, camera and recovery. Use accepted room, body and state contracts. |
| join | Master → Engine | all six feature lanes | Integrate accepted commits and shared files including sim, main, projector, city, actors, map, pit, styles and packaging. Reconcile controls, asset inclusion, tests and any necessary launch instructions. |
| screen | Maestro → Master | join | Run [acceptance](ACCEPTANCE.md) at the integrated SHA. Collect logs, hashes, direct-file and Pages-subpath evidence, timings, mobile and native checks. |
| review | Master → Maestro | screen | Inspect the complete diff, version the results and prepare a PR description. Report a specific owner decision and stop before merge. |

Parallelism is dependency-driven. A reviewer can inspect a handoff while its own implementation waits. A single operator taking both roles should revisit the diff under the review checklist and label that review as self-review. Use actual commits for upstream dependencies. Master can fast-forward or cherry-pick reviewed commits into the integration branch as they clear. Spawn dependent worktrees from an integration SHA containing every required commit. Keep final shared-file wiring in join.

### 3. Freeze the seam between owners

The contract must settle the following decisions before parallel edits. Record any refinement once at the contract gate.

- **Addresses.** Treat `venues[0]` as the canonical street approach. Give the interior an ID of `velvet` and a local metre coordinate system. Publish street entry volume, exit transform, collision volumes, hat-rack pivot, bypass width, counter radius, camera clearances and an accessible landing. Distinguish outdoor controls from the indoor map.
- **Events.** Name `enter`, `approach`, `spin`, `bypass`, `settle`, `receipt`, `exit` and `recover`. Give each an integer tick, actor, room and encounter ID. Define named pose anchors and duration in ticks. Sound follows the accepted event stream.
- **Authority.** Simulation alone commits stock and receipts. Entering, leaving, reloading a scene, skipping the gag or replaying an intertitle cannot consume a tin. If Pip has reserved the club, the door stays explorable, personal payment is unavailable and his receipt can arrive while the player is inside. Resolve same-tick races in one documented order.
- **Failure paths.** A blocked gag becomes a bypass. Failed room loading returns Blackie to a valid street point with unchanged inventory and a way to finish the route. Do not trap a car, a duplicate rival or a held input in the doorway. Add one deterministic reproducer for each transition failure.
- **Integration probe.** Provide fixtures for both visit orders, independent Pip service, the late arrival, mute, wear off and the overhead view. Agree on a stable capture position and fixed input trace for comparisons. No debug shortcut may be required to finish the public build.

### 4. Repeat the orchestration loop

Master uses `node scripts/sprint01.mjs next` to find eligible tasks. The role names, graph and transitions are executable in [the ledger](../../../scripts/sprint01.mjs). Master alone writes its state. No state transition pushes Git, starts a paid job or marks a test as passing.

1. Select ready tasks by critical path and available resources. Check exclusive file ownership against work in progress. Mark each task active, then give the worker the brief below.
2. The worker reads only the relevant files, reproduces the current behavior, implements within bounds and runs the narrow tests. It commits to its own branch and returns a compact handoff. Maestro supplies requested artifacts to the owning worker, who verifies and commits them.
3. Master records the submission. The named reviewer checks the diff and repeats the decisive check. Verify only after the evidence matches the submitted SHA. Incorporate accepted work without rewriting another worker’s branch.
4. On failure record expected and observed behavior, a minimal failing case and its artifact. Reopen the responsible task. Stop affected dependents and keep their worktrees intact. The ledger invalidates downstream approvals transitively. Rebase the repair on accepted interfaces, then retest and re-review those dependents. Leave unrelated green lanes alone.
5. A transient service failure can be retried once after inspecting the log. For two repeated failures of the same cause, isolate the fault, change approach or split the task. Record the failed attempts. Escalate only a concrete external blocker, permission decision or scope conflict. Continue all remaining independent work.
6. Recompute ready work after every change. When the six feature lanes are verified, complete integration, screen and review. If integration uncovers a contract error reopen the contract and revalidate its dependents. Stop only on verified completion, an owner stop or exhaustion of unblocked work.

```mermaid
flowchart TD
    A[Inspect checkpoint] --> B{Ready tasks}
    B -->|Available| C[Assign exclusive paths]
    C --> D[Implement and test]
    D --> E[Review commit and evidence]
    E -->|Accepted| F[Integrate and record]
    F --> B
    E -->|Defect| G[Reopen affected tasks]
    G --> B
    B -->|None| H{Work remaining}
    H -->|Active| I[Collect next handoff]
    I --> E
    H -->|Blocked only| J[Record blocker and preserve state]
    H -->|All verified| K[Present candidate for owner review]
```

**Example commands.** Use real paths and results in place of the descriptions below. Run these only for actual state changes.

```sh
node scripts/sprint01.mjs status
node scripts/sprint01.mjs next
node scripts/sprint01.mjs start survey "Maestro working in integration checkout"
node scripts/sprint01.mjs submit survey "Record the real revision and evidence directory here"
node scripts/sprint01.mjs verify survey "Record the reviewer and repeated check here"
```

Other operations are `block TASK "cause and owner"`, `resume TASK "resolution"` and `rework TASK "failed check and evidence"`. Resume returns a blocked item to planned. Rework takes a reviewed or verified task back to planned and invalidates downstream tasks. Run status before resuming and compare it with `git status`, `git worktree list`, pending agent messages and evidence files. A stale write lock after a crash must be inspected before removal. Keep a single writer.

**Worker brief.** Give exactly one task ID, goal, base SHA, branch, worktree, allowed paths, forbidden paths, input contracts, dependency commits, acceptance IDs, test commands, evidence directory and reviewer. Ask for a single return with outcome, commit, changed paths, commands and actual results, remaining risks, any interface conflict and next dependency. Workers stop after handoff. They do not recruit more agents.

**Context recovery.** Keep RUN.md short. After each wave save decisions, verified and blocked IDs, accepted SHAs, worktree locations, the next exact command and links to large evidence. In chat summarize changes and risks. Do not paste meshes, base64, full test logs or every conversation into the checkpoint. At a new CLI session invoke the same kickoff prompt. Resume from the recorded branch, reconcile the ledger against disk, rerun only unproved checks and continue.

### 5. Close the sprint

Master must inspect the integrated commit, test the actual distributable and audit every acceptance ID. A missing required check remains blocked. Include any known baseline failure with its comparison. The handback contains a playable local path, change summary, branch and SHA, before-and-after frames, environment, route evidence, measurements, reviewers, unverified targets and a rollback plan. Keep a local branch unless the operator authorized a PR. If authorized, check the remote branch before pushing and open a reviewable PR against main. Monitor CI and fix failures. Only the owner decides whether to merge. Main publishes to Pages, so no direct sprint pushes to main.
