# 08 · Backup & Recovery — The GitHub Mirror

> **Operational documentation** · October 2026
> Covers the remote backup of the working sandbox, its update procedure, restore procedure, and credential handling. This is infrastructure documentation for the exploration project — not application building.

---

## 1. The mirror

| | |
| --- | --- |
| Repository | **https://github.com/Random1495701/JM-Crowdfunding** (private) |
| Purpose | Durable off-sandbox backup of the entire project state, updated after **every work session** |
| Content | Everything git-tracked in the sandbox: the `docs/` corpus, `data/john-martin-images.json`, `scripts/`, the dashboard source (`src/`, `prisma/`, configs), `worklog.md`, `db/custom.db` |
| Excluded | `node_modules/`, `.next/`, logs, `.env*` (via `.gitignore`) — all regenerable or non-content |

The mirror is a *backup*, not a deployment: the dashboard is not hosted anywhere public; it runs in the sandbox and is previewed through the workspace preview panel.

## 2. Update procedure (the standing rule)

**At the end of every work session, run:**

```bash
bash scripts/backup.sh "short description of what this session changed"
```

The script: stages all tracked changes → commits (skips if nothing new) → pushes `main` → on rejection, pulls `--rebase` and retries → prints the last commit. The sandbox also auto-commits periodically (UUID-named commits, author "Z User"); those are harmless — `backup.sh` simply pushes whatever is newest.

## 3. Credential handling

- Access uses a **fine-grained personal access token** owned by `Random1495701`, granted to the work agent.
- The token is stored **only** in the sandbox's git credential store (`~/.git-credentials`, permissions `600`). It is **never committed** to the repository — no secrets exist in any tracked file.
- **Token rotation:** if the PAT is ever revoked or rotated, replace the single line in `~/.git-credentials` with `https://Random1495701:<new-token>@github.com` (or re-share the new token with the agent, which re-primes the store). Nothing in the repo changes.
- **Required token permissions** (learned the hard way, see §5): *Contents: Read and write* is what authorizes `git push`/`git pull`. *Administration* and *Actions* do **not**. *Metadata: Read-only* is mandatory and included automatically.

## 4. Restore procedure

1. `git clone https://github.com/Random1495701/JM-Crowdfunding.git && cd JM-Crowdfunding`
2. `bun install`
3. `bun run db:push && bun scripts/seed.mjs` — rebuilds SQLite from `data/john-martin-images.json` (or skip: `db/custom.db` is itself backed up)
4. `bun run dev` — the John Martin Archive dashboard serves at `/`
5. Optional data refresh: `bun scripts/gather-images.mjs` → `bun scripts/export-docs.mjs` → re-seed

Recovery point objective: at most one work session of loss (the standing rule in §2).

## 5. Setup history & status

| Date | Event |
| --- | --- |
| 2026-10-01 | Repo created (private). Initial PAT granted Administration + Actions — **push failed: "Write access to repository not granted"** (403). Root cause: fine-grained PAT lacked *Contents: Read and write*. |
| 2026-10-01 | All backup infrastructure staged locally: `scripts/backup.sh`, root `README.md`, this document, git identity (`Nerses Malakjan <nerses@nerses.xyz>`), remote `origin`, credential store primed. |
| 2026-10-01 | User added **Contents: Read and write** to the PAT → **first sync executed; mirror is live.** Standing rule (§2) in effect from this session onward. (One rebase conflict vs. GitHub's repo-creation README stub — resolved in favor of ours.) |
| 2026-10-01 | Hygiene: `.env` (sandbox `DATABASE_URL` only — no secrets) had been tracked before the ignore rule existed; **untracked** so future secret additions can never ride into commits. `.gitignore` already covers it. |

## 6. Verification checklist (after any sync)

1. `git log --oneline -1` locally shows the session commit.
2. GitHub repo → Code tab shows the same latest commit (or `git ls-remote origin main`).
3. `docs/04-image-catalog-full.md` present in the remote tree (the biggest content file — a good canary).
