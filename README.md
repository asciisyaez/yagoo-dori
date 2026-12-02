# Yagoo-dori

Yagoo-dori is an English-first hololive Dreams database, combined Member/Leader Outfit tier list, and owned-roster team builder. It is a noncommercial fan project built for quick card comparison and legal five-Member team decisions.

**Live site:** [asciisyaez.github.io/yagoo-dori](https://asciisyaez.github.io/yagoo-dori/)

## What is included

- 54 talents, 93 five-star Member cards, and 54 four-star Member cards.
- 147 linked Leader Outfits with locally served card icons and illustrations.
- Searchable card, talent, Outfit, skill, synergy, guide, and changelog routes.
- Three ranking lenses backed by pinned mechanics, a frozen 30-chart benchmark, matched substitutions, and deterministic uncertainty estimates.
- A Bloom-aware team calculator with Oshi constraints and all-120-order placement analysis.
- Roll comparison ranks unowned cards by independent Bloom 0 team gain against one saved-roster baseline, with streamed results, pause/resume, and lineup details. The owned team remains available in every comparison. Non-upgrades also show signed differences for a required Member swap; saved Oshi and Member locks can be ignored without editing the saved roster.

Yagoo-dori tiers are comparative results under the published neutral account assumptions. The calculator uses deterministic bounded search and does not claim an absolute Live Score or a certified full-roster global optimum.

## Development

Use Node.js 24 and the pinned pnpm 10.14.0 from `packageManager`.
Enable Corepack's shims and confirm `pnpm --version` before installing.
If the environment supplies another global pnpm version, put the Corepack shims
first in `PATH` so nested project scripts use the same pinned version.

```powershell
corepack enable
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://127.0.0.1:3000`.

## Verification

Run the repository checks in this order:

```powershell
pnpm install --frozen-lockfile
pnpm audit --prod --audit-level=high
pnpm lint
pnpm typecheck
pnpm test
pnpm assets:check
pnpm data:validate
pnpm build
pnpm test:e2e
pnpm build:pages
pnpm test:e2e:pages
pnpm project:status
```

`pnpm build:pages` produces the repository-subpath-safe static export in `apps/web/out`. The v0.1 site is already live; see [`docs/release.md`](docs/release.md) for the guarded future-release and rollback procedure.

## Refreshing generated results

For a scheduled check, fetch `origin Green` and run `pnpm data:patch-watch`.
It compares pinned public English and Japanese catalog inputs at the exact
remote production commit, not the local checkout or integration branch.
`UPSTREAM_MATCHES` applies only to those repositories: still check official
announcements for dates, songs, and other changes. A new upstream revision
requires review, not an automatic pin bump. If source access or the Green object
is missing, the command exits nonzero and explains the blocker. See the
[release runbook](docs/release.md#scheduled-game-updates).

After reviewing an upstream update, regenerate deterministic outputs in order:

```powershell
pnpm data:sync
pnpm rankings:generate
pnpm guides:generate
pnpm data:validate
```

Guide regeneration accepts `--workers=1` through `--workers=4` (default 1). Workers produce isolated anchor results and publish one schema-checked merge after every requested guide succeeds. Use a fixed `--generated-at` timestamp for reproducibility.

For routine updates, `pnpm data:patch-intake --reuse-verified-art` checks the existing local art before importing, retains verified art for unchanged identities, downloads new cards from reviewed public mappings, applies reviewed portrait crops, and regenerates previews. The standalone import supports the same flag: `pnpm data:sync:public --reuse-verified-art`. `--skip-art` requires complete existing coverage and cannot add artwork for a new card. To re-download an existing asset deliberately, use the default full import and re-review any changed editorial mappings.

Local public-data mirrors must contain every requested pinned commit, including any historical song revision. The fetch helper reads that commit's Git object, so a newer checkout or dirty working file cannot impersonate older source data. Missing commits fail with recovery instructions. `pnpm test` includes these mirror regressions; browser tests check every unowned catalog ID in both the roll picker and pending comparison list. Follow [the update skill](.agents/skills/update-holodori-meta/SKILL.md) for the complete intake and release sequence.
