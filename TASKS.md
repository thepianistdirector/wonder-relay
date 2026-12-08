> **Superseded (2026-12-08):** This legacy planning archive (W1–W6) is superseded by the active 12-month quarterly roadmap in [ROADMAP.md](ROADMAP.md) (M1–M8) and the contributor quests in [`tanduna/quests.json`](tanduna/quests.json).

# Wonder Relay: task contracts

Twelve proposed work packages, with named waves and dependency order. None is completed by publishing this document. The linked Tanduna revision is the contribution authority; this repository records the maintainer's intended contract while Tanduna's structured requirement support is being updated.

Every task below names its repository, branch, verified planning commit, preferred model, allowed fallback, immutable public skills, task-specific testing procedure and maintainer acceptance flow. A later implementation task still needs its prerequisite code, a rebased execution revision, narrow file scope and real functional commands. Do not treat the current planning commit as if that future code exists.

The allowed model pair is GPT-6 Astra and Claude Fable 5.1, with the effort stated per task. A model declaration is not independent runtime evidence; unresolved proof remains visible to the maintainer. See [CONTRIBUTING.md](CONTRIBUTING.md) and [the machine-readable authored contracts](task-contracts.json).

## W1-T1 — Design the three-room adventure

**Wave:** W1 · **Prerequisites:** None; maintainer scope review first

Specify the player verbs, shared puzzle discoveries and ending of one short adventure.

**Saved Tanduna task:** [W1-T1](https://tanduna.com/p/wonder-relay/tasks/tsk_add3e2965bddd9d8b1fef1a8353f125a)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Maintainer accepts the scoped design protocol; this is not product implementation.

**Preferred:** `gpt-6-astra` / medium. **Accepted fallback:** `claude-fable-5-1` / medium. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Each room introduces a distinct interaction that contributes to the final puzzle.
- Players can recover from mistakes without losing the entire adventure.

### Testing procedure

Paper-play the three rooms in order with two cooperating roles. For each puzzle, record discoverable actions, the shared insight, a wrong attempt and a recovery path that does not require restarting the whole adventure.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

This task uses the saved reproducible manual protocol. Distinguish paper/synthetic exercises from actual participant or physical observations.

**Evidence artifact:** `docs/work/W1-T1/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W1-T2 — Prototype the toy physics loop

**Wave:** W1 · **Prerequisites:** W1-T1

Test grabbing, linking and activating a small set of contraption pieces.

**Saved Tanduna task:** [W1-T2](https://tanduna.com/p/wonder-relay/tasks/tsk_519c7fafab7420750b75e4b1d3516c5a)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Controls give readable feedback and support remapping and assist options.
- Observe pairs playing without designer instructions and document confusing interactions.

### Testing procedure

Manipulate the agreed toy objects through a success case, a failed contraption and reset. Repeat a setup from the same initial state and compare the task-relevant result and player understanding.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W1-T2/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W2-T1 — Synchronize cooperative contraptions

**Wave:** W2 · **Prerequisites:** W1-T1, W1-T2

Define authority for shared objects, triggers and completion state.

**Saved Tanduna task:** [W2-T1](https://tanduna.com/p/wonder-relay/tasks/tsk_df232d03f3ef2365a9806b4ee7bfd263)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Delayed or duplicate inputs cannot award multiple completions or strand an object.
- A reconnecting player recovers the same puzzle state as the group.

### Testing procedure

Run two independent clients through shared grabs and contraption activation. Disconnect a participant and reorder updates; compare recovered ownership, puzzle state and reset behavior.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W2-T1/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W2-T2 — Build the authored starter adventure

**Wave:** W2 · **Prerequisites:** W1-T1, W1-T2, W2-T1

Integrate the three rooms with art direction, audio cues and accessible guidance.

**Saved Tanduna task:** [W2-T2](https://tanduna.com/p/wonder-relay/tasks/tsk_513b6caae6278f60a10b340003033747)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- A group can start, finish and replay the complete adventure.
- Important information is conveyed beyond color or sound alone.

### Testing procedure

Complete all three authored rooms with a new pair. Record stuck points and hints actually used; try the identified wrong solutions and confirm recovery preserves the ability to continue.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W2-T2/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W3-T1 — Build a constrained remix editor

**Wave:** W3 · **Prerequisites:** W2-T1, W2-T2

Allow players to modify a starter room using the proven toy pieces.

**Saved Tanduna task:** [W3-T1](https://tanduna.com/p/wonder-relay/tasks/tsk_55c6b9eeb96e1ca2bae21feec2404325)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- A new creator can place, test, undo and save one playable change.
- The editor prevents or clearly diagnoses an impossible spawn or missing exit.

### Testing procedure

Use the editor to duplicate a room, change one contraption, undo, playtest and export. Reopen in a fresh workspace and reproduce the edited behavior; diagnose a missing asset or invalid connection.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W3-T1/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W3-T2 — Ship share and replay packages

**Wave:** W3 · **Prerequisites:** W2-T1, W2-T2, W3-T1

Export a room with its required assets and open it on another installation.

**Saved Tanduna task:** [W3-T2](https://tanduna.com/p/wonder-relay/tasks/tsk_2c84f5135ad676c4acbff260f6d4b0ac)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Another group can import and finish the package without local creator files.
- Untrusted packages are bounded and cannot execute arbitrary host code.

### Testing procedure

Export an adventure, share its package and replay on a clean instance. Compare gameplay-relevant content and attribution; repeat with an unsupported version and verify a clear refusal without save damage.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W3-T2/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W4-T1 — Create branching adventure trails

**Wave:** W4 · **Prerequisites:** W3-T1, W3-T2

Link completed rooms into a discoverable sequence with optional branches.

**Saved Tanduna task:** [W4-T1](https://tanduna.com/p/wonder-relay/tasks/tsk_1d1d6ec58bec722a2f6bdfdd82317d2e)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- A broken or unavailable chapter has a visible skip or recovery path.
- The player can inspect who authored and remixed each chapter.

### Testing procedure

Create a trail with two branches and revisit one branch after completion. Verify navigation, progress and remix lineage; test a missing or cyclic trail reference and a recoverable return path.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W4-T1/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W4-T2 — Build creator provenance and review tools

**Wave:** W4 · **Prerequisites:** W3-T1, W3-T2

Track licenses, attribution and review status for submitted content.

**Saved Tanduna task:** [W4-T2](https://tanduna.com/p/wonder-relay/tasks/tsk_2978213896c302b1d532494c5224858f)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Missing rights information blocks public distribution without blocking local creation.
- Reviewers can reproduce a submission and report a specific content or gameplay issue.

### Testing procedure

Submit a remix with declared source attribution, review it, then reject a conflicting or unlicensed asset. Confirm accepted versions remain available and that the moderation record does not invent creator consent.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W4-T2/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W5-T1 — Pilot a curated community library

**Wave:** W5 · **Prerequisites:** W4-T1, W4-T2

Publish a bounded reviewed library with tags, reports and removal recovery.

**Saved Tanduna task:** [W5-T1](https://tanduna.com/p/wonder-relay/tasks/tsk_61c2ac7611aba3f8b59bcc7097165953)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Discovery does not require popularity purchases or opaque creator ranking.
- A removed room stops new distribution and leaves an intelligible trail placeholder.

### Testing procedure

Ask volunteer creators to submit packages to the curated library. Exercise review, discovery, install and removal using test packages; record actual creator effort, broken packages and moderation load.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W5-T1/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W5-T2 — Test inclusive play and creation

**Wave:** W5 · **Prerequisites:** W4-T1, W4-T2

Run sessions across different experience levels and accessibility needs.

**Saved Tanduna task:** [W5-T2](https://tanduna.com/p/wonder-relay/tasks/tsk_e5eb71786f37121d9852674dd76d14f9)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Capture barriers in controls, reading, timing and collaboration with participant consent.
- Fix the highest-impact barriers and repeat the affected play or creation task.

### Testing procedure

Run both play and creation paths using the claimed keyboard, control and accessibility modes. Capture concrete blocked actions, assistive behavior and recovery rather than inferring accessibility from a screenshot.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

This task uses the saved reproducible manual protocol. Distinguish paper/synthetic exercises from actual participant or physical observations.

**Evidence artifact:** `docs/work/W5-T2/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W6-T1 — Run the play-create-pass experiment

**Wave:** W6 · **Prerequisites:** W5-T1, W5-T2

Follow groups as they play, remix and hand an adventure to another group.

**Saved Tanduna task:** [W6-T1](https://tanduna.com/p/wonder-relay/tasks/tsk_8d83ed6e9da0393d9b8b7bc34071f034)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- Measure completion, successful remix sharing and voluntary return without claiming product-market fit.
- Publish where the loop breaks and a concrete revision plan.

### Testing procedure

Observe volunteers completing play, making a meaningful remix and passing it to another player. Count each observed stage and abandonment separately; follow whether the recipient can play the resulting package.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

This task uses the saved reproducible manual protocol. Distinguish paper/synthetic exercises from actual participant or physical observations.

**Evidence artifact:** `docs/work/W6-T1/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.

## W6-T2 — Package hosting and creator operations

**Wave:** W6 · **Prerequisites:** W5-T1, W5-T2, W6-T1

Document hosting limits, backups, content review and supported client budgets.

**Saved Tanduna task:** [W6-T2](https://tanduna.com/p/wonder-relay/tasks/tsk_9e93cf7ad64709d53ab2ea4a1ce077e5)

**Repository:** [https://github.com/thepianistdirector/wonder-relay](https://github.com/thepianistdirector/wonder-relay) · **Branch:** `main`

**Planning base commit:** [`4fb4693ea2765667d4e789b5c0ed90361a95e6bd`](https://github.com/thepianistdirector/wonder-relay/commit/4fb4693ea2765667d4e789b5c0ed90361a95e6bd)

**Execution gate:** Prerequisite results must be accepted and integrated. Maintainer publishes a new task revision against that integrated base before execution; runtime work also needs the real harness and exact allowed paths.

**Preferred:** `gpt-6-astra` / high. **Accepted fallback:** `claude-fable-5-1` / high. Other models require a maintainer revision before work.

**Required skills:** [contribution protocol](https://raw.githubusercontent.com/thepianistdirector/context-harbor/a288bac1ff8bf87fe382ee6bf15ace4c0a090cbd/.agents/skills/tanduna-contribution/SKILL.md) and [Wonder Relay validation](https://raw.githubusercontent.com/thepianistdirector/wonder-relay/4fb4693ea2765667d4e789b5c0ed90361a95e6bd/.agents/skills/wonder-relay-validation/SKILL.md), at the linked immutable versions.

### Acceptance criteria

- An independent host can restore a library and preserve creator attribution.
- Measure bandwidth, storage and moderation work for the pilot before widening access.

### Testing procedure

Have a second operator install the library and game service, restore a backup and handle a broken package report. Document hardware, workload, supported versions and unresolved creator support costs.

Record setup/fixtures, actions, expected and observed results, relevant logs or artifacts, and PASS / FAIL / NOT RUN for each criterion.

Existing baseline checks (repository root; identity and patch hygiene only):

```sh
git rev-parse HEAD
git status --short
git diff --check 4fb4693ea2765667d4e789b5c0ed90361a95e6bd
```

Exact functional commands, fixtures and paths must be ratified in the execution revision once the prerequisite-selected stack/harness exists. Do not claim these future checks ran.

**Evidence artifact:** `docs/work/W6-T2/acceptance.md` plus the actual patch, fixtures and logs within the approved task scope.

### Acceptance workflow

1. Contributor identifies the saved Tanduna task revision, repository/base, accepted prerequisites, selected primary or fallback model and effort, and exact required skill versions.
2. Contributor performs the task-specific testing procedure and maps each original acceptance criterion to setup, expected result, observed result and reproducible evidence. Failed and unrun checks remain visible.
3. Maintainer reproduces the material checks, reviews the scoped patch or design artifact and verifies the stated model/skill evidence. Unsupported model claims or missing evidence remain unresolved rather than accepted automatically.
4. Maintainer records acceptance or requested changes against the reviewed revision. A passing format check, generated patch or completed model invocation does not by itself satisfy the task.
