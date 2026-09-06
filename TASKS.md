# Wonder Relay: proposed work packages

These are planning briefs. No task is complete or approved for automatic execution. Before implementation, maintainers must publish a scoped task revision with the actual repository, paths, tools and validation commands.

## W1-T1 — Design the three-room adventure

**Wave:** W1 · **Status:** Planned · **Prerequisites:** None; begin with maintainer scope review

Specify the player verbs, shared puzzle discoveries and ending of one short adventure.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Each room introduces a distinct interaction that contributes to the final puzzle.
- Players can recover from mistakes without losing the entire adventure.

## W1-T2 — Prototype the toy physics loop

**Wave:** W1 · **Status:** Planned · **Prerequisites:** W1-T1

Test grabbing, linking and activating a small set of contraption pieces.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Controls give readable feedback and support remapping and assist options.
- Observe pairs playing without designer instructions and document confusing interactions.

## W2-T1 — Synchronize cooperative contraptions

**Wave:** W2 · **Status:** Planned · **Prerequisites:** W1-T1, W1-T2

Define authority for shared objects, triggers and completion state.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Delayed or duplicate inputs cannot award multiple completions or strand an object.
- A reconnecting player recovers the same puzzle state as the group.

## W2-T2 — Build the authored starter adventure

**Wave:** W2 · **Status:** Planned · **Prerequisites:** W1-T1, W1-T2

Integrate the three rooms with art direction, audio cues and accessible guidance.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- A group can start, finish and replay the complete adventure.
- Important information is conveyed beyond color or sound alone.

## W3-T1 — Build a constrained remix editor

**Wave:** W3 · **Status:** Planned · **Prerequisites:** W2-T1, W2-T2

Allow players to modify a starter room using the proven toy pieces.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- A new creator can place, test, undo and save one playable change.
- The editor prevents or clearly diagnoses an impossible spawn or missing exit.

## W3-T2 — Ship share and replay packages

**Wave:** W3 · **Status:** Planned · **Prerequisites:** W2-T1, W2-T2

Export a room with its required assets and open it on another installation.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Another group can import and finish the package without local creator files.
- Untrusted packages are bounded and cannot execute arbitrary host code.

## W4-T1 — Create branching adventure trails

**Wave:** W4 · **Status:** Planned · **Prerequisites:** W3-T1, W3-T2

Link completed rooms into a discoverable sequence with optional branches.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- A broken or unavailable chapter has a visible skip or recovery path.
- The player can inspect who authored and remixed each chapter.

## W4-T2 — Build creator provenance and review tools

**Wave:** W4 · **Status:** Planned · **Prerequisites:** W3-T1, W3-T2

Track licenses, attribution and review status for submitted content.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Missing rights information blocks public distribution without blocking local creation.
- Reviewers can reproduce a submission and report a specific content or gameplay issue.

## W5-T1 — Pilot a curated community library

**Wave:** W5 · **Status:** Planned · **Prerequisites:** W4-T1, W4-T2

Publish a bounded reviewed library with tags, reports and removal recovery.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Discovery does not require popularity purchases or opaque creator ranking.
- A removed room stops new distribution and leaves an intelligible trail placeholder.

## W5-T2 — Test inclusive play and creation

**Wave:** W5 · **Status:** Planned · **Prerequisites:** W4-T1, W4-T2

Run sessions across different experience levels and accessibility needs.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Capture barriers in controls, reading, timing and collaboration with participant consent.
- Fix the highest-impact barriers and repeat the affected play or creation task.

## W6-T1 — Run the play-create-pass experiment

**Wave:** W6 · **Status:** Planned · **Prerequisites:** W5-T1, W5-T2

Follow groups as they play, remix and hand an adventure to another group.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- Measure completion, successful remix sharing and voluntary return without claiming product-market fit.
- Publish where the loop breaks and a concrete revision plan.

## W6-T2 — Package hosting and creator operations

**Wave:** W6 · **Status:** Planned · **Prerequisites:** W5-T1, W5-T2

Document hosting limits, backups, content review and supported client budgets.

Start only after the listed prerequisites and scope are accepted by a maintainer. Work in the project's own repository. Document assumptions, unresolved questions and reproducible evidence. This is a proposed work package, not a claim that the implementation already exists.

Acceptance criteria:

- An independent host can restore a library and preserve creator attribution.
- Measure bandwidth, storage and moderation work for the pilot before widening access.
