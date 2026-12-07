# Project Instructions for AI Agents

This file provides instructions and context for AI coding agents working on this project.

**Product:** All Systems Go — local-first AI camera / assistant director / spatial filmmaking. Ground docs: `docs/all-systems-go/`. The SvelteKit app is the spatial viewer, not the camera firmware.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:6cd5cc61 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/SYNC_CONCEPTS.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

## Beads Dolt sync

- **Never run `bd init` again.** A fresh clone already works: `bd` derives the Dolt remote from git origin, and `.beads/config.yaml` pins `sync.remote` to `git+ssh://git@github.com/dukedorje/web3d-space.git`. `bd init` would create a new database with no shared lineage.
- Cross-machine sync is Dolt, not JSONL: `bd dolt pull` / `bd dolt push`. Data lives at `refs/dolt/data` on GitHub (plus `refs/heads/__dolt_remote_info__`). `.beads/issues.jsonl` is a passive export.
- `bd dolt remote list` should print `origin`. The hooks warning "no Dolt remote configured" is a false alarm — verify with that command, don't "repair" it.
- Fresh clone: `bd bootstrap` (or just `bd list`) hydrates from `sync.remote`. Do not `bd import` during normal operation.

## Build & Test

_Add your build and test commands here_

```bash
# Example:
# npm install
# npm test
```

## Architecture Overview

_Add a brief overview of your project architecture_

## Conventions & Patterns

_Add your project-specific conventions here_

## Spell candles

- Briefs and source meshes: `cad/candles/<id>/` (first: `bhaskara-healing`). Viewer: `/candle?v=<name>`.
- Generate a mesh: `bun scripts/meshy.ts text cad/candles/<id>` or `... image cad/candles/<id> <image>`. Needs `MESHY_API_KEY` in `.env` (Meshy Pro or higher, about 20 credits per mesh). It copies the GLB to `static/candles/<id>/`.
