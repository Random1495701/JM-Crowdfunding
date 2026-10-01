# JM-Crowdfunding — The John Martin Catalogue Project

Durable backup mirror of the working sandbox for the **John Martin (1789–1854) monograph-product exploration** — research toward a premium product line (unbound elephant folio, limited giclée editions, postcards) and its crowdfunding campaign.

Owner: Nerses Malakjan ([nerses.xyz](https://www.nerses.xyz)) · Mode: **exploration & documentation only** (no app-building unless explicitly requested).

## Start here

- **`docs/README.md`** — the dossier index (brief → legal → image database → full catalog → market → product/crowdfunding → research log → backup)
- **`docs/04-image-catalog-full.md`** — the complete 268-image inventory, tiered by freedom of use
- **`worklog.md`** — running log of every work session (read this first when resuming work)

## What's in here

| Path | Contents |
| --- | --- |
| `docs/` | The exploration dossier (8 documents + index) |
| `data/john-martin-images.json` | The 268-record image dataset (gathered 2026-10-01) |
| `scripts/` | `gather-images.mjs` (dataset pipeline) · `export-docs.mjs` (catalog generator) · `seed.mjs` (DB seed) · `backup.sh` (this mirror's sync script) |
| `src/`, `prisma/`, configs | "The John Martin Archive" dashboard — interactive companion to the dataset |
| `db/custom.db` | Seeded SQLite (regenerable from the JSON, see below) |

## Restore quickstart

```bash
git clone https://github.com/Random1495701/JM-Crowdfunding.git
cd JM-Crowdfunding
bun install
bun run db:push && bun scripts/seed.mjs   # rebuild the SQLite db from data/john-martin-images.json
bun run dev                               # dashboard at http://localhost:3000
```

Optional refresh: `bun scripts/gather-images.mjs` (re-gather dataset) · `bun scripts/export-docs.mjs` (regenerate `docs/04`).

## Backup policy

This mirror is updated at the end of every work session via `bash scripts/backup.sh "message"` — see `docs/08-backup-and-recovery.md` for the full procedure, credential handling, and recovery notes.
