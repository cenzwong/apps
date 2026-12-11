# Cenz Apps work board

Each task is a Markdown file. Its directory is its status: `ready`, `backlog`, `in-progress`, `blocked`, or `done`. The handoff remains the source of proposed product requirements; tickets describe work still to be proved.

Pick the highest-priority ready task whose dependencies are all in `done`, breaking ties by task ID. Move it to `in-progress` without overwriting another file. Keep dependencies in backlog until their prerequisites are done. Record changes and evidence in the ticket; move it to `done` only after all acceptance criteria are met. If work cannot proceed, record the blocker and the specific unblock action before moving it to `blocked`.

Each task has a unique ID, title, priority, creation date, dependency IDs and labels. Preserve completed tickets so dependency history remains inspectable. Never treat a build or automated test as proof of live deployment or application behaviour it did not exercise.

See [the delivery plan](../docs/delivery-plan.md), the current [Technical Console handoff](../docs/technical-console-handoff.md), and the [original handoff](../handoff.md).
