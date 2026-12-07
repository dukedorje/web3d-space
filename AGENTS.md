# Agent Instructions

This project uses **bd** (beads) for issue tracking. Run `bd prime` for full workflow context.

> **Architecture in one line:** Issues live in a local Dolt database
> (`.beads/dolt/`); cross-machine sync uses `bd dolt push/pull` (a
> git-compatible protocol), stored under `refs/dolt/data` on your git
> remote — separate from `refs/heads/*` where your code lives.
> `.beads/issues.jsonl` is a passive export, not the wire protocol.
>
> See [SYNC_CONCEPTS.md](https://github.com/gastownhall/beads/blob/main/docs/SYNC_CONCEPTS.md)
> for the one-screen overview and anti-patterns (don't treat JSONL as the
> source of truth; don't `bd import` during normal operation; don't
> reach for third-party Dolt hosting before trying the default).

## Git LFS (Forgejo / mimir)

Large 3D assets (GLB, SOG, splat, HDR, PLY, USD, KTX2, …) are Git LFS.
Objects live on **Forgejo**, not GitHub: `https://mimir.worldtree.network/duke/web3d-space`.
`.lfsconfig` pins `lfs.url` there. GitHub `origin` stays canonical for git; pointer files only.

```sh
git lfs install          # once per machine
git remote add forgejo git@mimir.worldtree.network:duke/web3d-space.git   # if missing
git push origin main
git push forgejo main    # this is the LFS upload (SSH auth)
```

Do not `git add` a dreamballz GLB until LFS is tracking it (`.gitattributes`).

## Dreamballz world pull (`ssh xibu`)

Public site is `https://dreamballz.com` (dashboard PM2 on `127.0.0.1:3000`). There is **no single Gaussian-splat environment** of the whole world. Pullable 3D:

| What | URL / path | Notes |
|---|---|---|
| XELA vessel | `https://dreamballz.com/live/xela.glb` (37M) | Room `xela-ship` scene.json already names this + `environment: starfield` |
| my-scene / XELASHIP | `https://dreamballz.com/live/my-scene.glb` (25M) | Same family |
| World-Tree doorway | `https://dreamballz.com/scape/WT_DOORWAY.glb` (7.2M) | |
| DingDong sky | `https://dreamballz.com/dingdong/hdri/planet-atmosphere.png` (12M) | PNG, not `.hdr` |
| Blenderz captures | `https://dreamballz.com/scenes/<id>/scene.glb` | 93 ids under `/var/www/scenes/` |
| Room export | `GET /api/world/export/room/<slug>` | Kinded objects JSON (`world-tree-room/1`) |
| Room Three scene | `GET /api/rooms/<slug>/scene` | `sovrians-box-room` is 615 Three.js meshes, **no GLB src** — not a drop-in world document |
| Test splat | `https://dreamballz.com/uploads/test-capture.splat` | 6.4K, not a real env |

On-box: rooms in `/root/dashboard_v3/game-workspace/rooms/`; extra GLB/HDR in `game-workspace/assets` and `uploads/`. Sanctum shell (42M) is `/root/dingdong-cabinet/static/wtm-scene/sanctum-shell-opt.glb` (not on the public `/live/` list).

First web3d-space world document: HDRI = dingdong planet PNG, entity GLB = `/live/xela.glb` (or a `/scenes/<id>/scene.glb`). Do not treat sovrians-box JSON as GLB.

## Favicon (hyper-sigil)

Not the Svelte logo. `src/lib/assets/favicon.svg` + `static/favicon.svg` / `static/favicon.ico` are a frozen still of xibu `dashboard_v3/public/js/hyper-sigil.js` at `t=2000` (the reduced-motion frame): tetra Dream-Field cell + counter-rotating cyan hex / 12-gon rings, gold `#F5BE4F` / cyan `#22E0E2`. Do not invent a new mark — that renderer is the live portal on dreamballz/xibudojo. Limen (`data/hypersigils.json`) is the forged door-keeper; its glyphSeed is hue 117 / 3 shapes, but the landing canvas is the square-readable sigil.

## Type pairing (soft — exceptions allowed)

- **Display / lock-in / titles:** Space Age — `static/fonts/space-age.ttf` (Justin Callaghan, personal use; keep `static/fonts/Space.txt` with it).
- **Numerals:** Tactic Sans — full set in `static/fonts/tactic-sans/` (Thin→Ultra, roman+italic, plus Extended and Extra Extended). Prefer Extra Extended Black for HUD digits.
- Do not invent a third display face. If a surface needs something else, that's an allowed exception — note why.

Faces are registered in `src/lib/fonts.css`. Tailwind tokens: `font-display`, `font-numerals`.

## Lightning radio world (`/mesh`)

Simulated Lightning Mesh `GET /api/radio` (schema v1) from the four-router
802.11s fleet (Front Porch, Kitchen, Workshop, Hill). Directory gossips
in, then stations + HWMP paths. PlayCanvas, not myscape. Local `vite dev`.

## GPU ops console (`/gpu`)

Local `vite dev` only. GitHub Pages SSG skips it. Needs `RUNPOD_API_KEY` in `.env` (same RunPod account as negotiated). Default SKU: **RTX PRO 4500 Blackwell** in **EU-RO-1** at $0.72/hr — cheapest HIGH-stock Blackwell that beats a T4000 on tensor/FP4. Auto-off 30 min, `aicam-` pods only. Never terminate `negotiated-gpu-*`. Details: `docs/all-systems-go/GPU-SIM.md`.

## Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work atomically
bd close <id>         # Complete work
bd dolt push          # Push beads data to remote
```

## Non-Interactive Shell Commands

**ALWAYS use non-interactive flags** with file operations to avoid hanging on confirmation prompts.

Shell commands like `cp`, `mv`, and `rm` may be aliased to include `-i` (interactive) mode on some systems, causing the agent to hang indefinitely waiting for y/n input.

**Use these forms instead:**
```bash
# Force overwrite without prompting
cp -f source dest           # NOT: cp source dest
mv -f source dest           # NOT: mv source dest
rm -f file                  # NOT: rm file

# For recursive operations
rm -rf directory            # NOT: rm -r directory
cp -rf source dest          # NOT: cp -r source dest
```

**Other commands that may prompt:**
- `scp` - use `-o BatchMode=yes` for non-interactive
- `ssh` - use `-o BatchMode=yes` to fail instead of prompting
- `apt-get` - use `-y` flag
- `brew` - use `HOMEBREW_NO_AUTO_UPDATE=1` env var

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:970c3bf2 -->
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
   bd dolt push
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

<!-- BEGIN BEADS CODEX SETUP: generated by bd setup codex -->
## Beads Issue Tracker

Use Beads (`bd`) for durable task tracking in repositories that include it. Use the `beads` skill at `.agents/skills/beads/SKILL.md` (project install) or `~/.agents/skills/beads/SKILL.md` (global install) for Beads workflow guidance, then use the `bd` CLI for issue operations.

### Quick Reference

```bash
bd ready                # Find available work
bd show <id>            # View issue details
bd update <id> --claim  # Claim work
bd close <id>           # Complete work
bd prime                # Refresh Beads context
```

### Rules

- Use `bd` for all task tracking; do not create markdown TODO lists.
- Run `bd prime` when Beads context is missing or stale. Codex 0.129.0+ can load Beads context automatically through native hooks; use `/hooks` to inspect or toggle them.
- Keep persistent project memory in Beads via `bd remember`; do not create ad hoc memory files.

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/SYNC_CONCEPTS.md for details and anti-patterns.
<!-- END BEADS CODEX SETUP -->

## Spell candles

- Briefs and source meshes: `cad/candles/<id>/` (first: `bhaskara-healing`). Viewer: `/candle?v=<name>`.
- Generate a mesh: `bun scripts/meshy.ts text cad/candles/<id>` or `... image cad/candles/<id> <image>`. Needs `MESHY_API_KEY` in `.env` (Meshy Pro or higher, about 20 credits per mesh). It copies the GLB to `static/candles/<id>/`.
