# 07 · Research Log — Methods, Confidence, Open Questions

> **Exploration dossier** · October 2026
> The audit trail: how findings were produced, what is verified versus assumed, and the prioritised menu of next explorations.

---

## 1. Session timeline

| Session | Focus | Output |
| --- | --- | --- |
| 1 — Feasibility research | Legality, museum collections map, first market scan, product concepts | Verdict: legal; source strategy (Met/Yale/Cleveland/Commons open channels; avoid British Museum & Tate restricted); resolutions spot-checked for hero works; competitor layers mapped (partially rate-limited) |
| 2 — Database build | "Build a cohesive database of all high-res images, categorised by freedom of use" | Gather pipeline (Commons walk + Met API + Cleveland API), 268-record dataset, licence-tier taxonomy, "John Martin Archive" dashboard at `/` |
| 3 — Documentation corpus | Convert exploration into cohesive `.md`s; working mode set to research + docs only | This `docs/` corpus; `scripts/export-docs.mjs`; auto-generated `04-image-catalog-full.md` |
| 4 — GitHub mirror | Backup infrastructure + first sync + `.env` hygiene | `scripts/backup.sh`, root `README.md`, `docs/08`; standing session-end sync rule |
| 5 — Market plan audit | Re-investigate market state, close gaps, identify improvements & scope expansion | Fresh findings F1–F4; `docs/09-market-plan-audit.md`; patches to 05/06/07 |

## 2. Tooling quirks (so future sessions don't re-trip)

| Tool / channel | Quirk | Workaround adopted |
| --- | --- | --- |
| `z-ai` CLI `web_search` / `page_reader` | Frequent **429 rate limits** | Sleep 30–90 s between calls; batch questions per call |
| Wikimedia Commons & Met collection APIs | No rate-limit problems at all | **Direct curl** became the preferred channel — this is how the gather pipeline works |
| Kickstarter discover/campaign pages | JS-rendered; static fetch returns a 5.7KB challenge page | Campaign facts verified via Wikipedia/press instead; exact totals need manual or agent-browser browsing (`09 §2.1 D2`) |
| King & McGaw catalogue | JS search — but `opensearch.xml` at the site root exposes the search template `/prints?q=` | Read `opensearch.xml` first for any retail site; category-filtered pages (`?category=pre-1900&q=…`) are static and parseable |
| Fine Art America | 429s direct curl | Commodity data from Etsy/press instead; manual browse if needed |
| Met API artist search | Polluted by "Martin Margiela" et al. | Filter by **Wikidata Q937096** (our John Martin) + date ≤1860 |
| Shell inline scripts | Apostrophes in artwork filenames break quoting | Always standalone `.mjs` files, never inline heredocs |
| Wikimedia CDN | 403s requests without a User-Agent; burst hotlinking draws 429s | Dashboard sends a descriptive UA and routes all images through the Next image optimizer (31-day cache) |
| Wikimedia thumbnails | Only a fixed width ladder is served (960/1280/1920/3840 px) | Preview upgrades 960→1280; originals linked for full resolution |

## 3. Confidence ledger

**Verified (safe to act on):**
- Public-domain status of the artworks (dates are matters of record).
- *Bridgeman v. Corel* (S.D.N.Y. 1999) principle for faithful reproductions.
- Licence terms of Met (CC0), Cleveland (CC0), Yale (open, "any purpose"), British Museum (CC BY-NC-SA, ≤2,500 px) — read from their published policies/APIs.
- All 268 dataset records: dimensions, tiers, and licence names machine-read at gather time (2026-10-01).
- Etsy commodity price band (CA$19–48); single ~$250 hand-painted replica sample.
- **[2026-10-01] King & McGaw carries zero John Martin works** (direct catalogue crawl via their opensearch template); comparable framed pre-1900 works £160–175.
- **[2026-10-01] Auction provenance of *The Destruction of Pharaoh's Host*** — £107,800 (Sotheby's 1991) → £758,050 (Christie's 2012, lot 139, est. £300–500K) → £1,509,102 export-bar asking price (gov.uk/RCEWA 2018) → Getty. Glenn Brown *After John Martin* £5,161,250 (corroborated ×2).
- **[2026-10-01] Stålenhag precedent pattern** (multiple KS campaigns → trade editions → Netflix), via Wikipedia.

**Assumed (reasonable, needs one confirmation pass before commercial print):**
- The stitched Commons panoramas' print quality (seams, per-panel resolution).
- Machine-read licences remain accurate at production time (files do occasionally change licence on Commons).
- Stålenhag campaign totals (pattern verified; figures not yet).
- Glenn Brown sale circumstances (price corroborated ×2; auction house/date not yet independently confirmed).

**Open (explicitly unresolved):**
- Tate Images quote for hi-res triptych files.
- Our-tier sold-price benchmarks + comparable campaign totals (`09 §2.1 D1–D2`).
- Sadak open scan (St. Louis terms unknown).
- Full operator crowdfunding tally.

## 4. Open-questions register

*Superseded by the updated register in `09-market-plan-audit.md §6` (adds Q9–Q11 and records closures). Each entry still has an owner-route in its home doc:*

| # | Question | Home |
| --- | --- | --- |
| Q1 | Tate triptych: stitch inspection result, or Tate Images quote? | `02 §8` |
| Q2 | ~~King & McGaw pricing & catalogue~~ **CLOSED 2026-10-01** (zero Martin works) | `05 §5.1`, `09 §0` |
| Q3 | Commodity ceiling (Redbubble/Society6) and eBay price anchors | `05 §5.2–5.3` |
| Q4 | Yale direct IIIF ingestion — new folio-capable files? | `03 §7` |
| Q5 | Sadak and *Seventh Plague* acquisition | `03 §6–7` |
| Q6 | Sample print quality from Tier 1 scans | `06 §4 G3` |
| Q7 | Community pulse (wojm.org.uk, Haydon Bridge, Milton societies) | `06 §4 G4` |
| Q8 | Full crowdfunding tally for campaign credibility copy | `05 §5.5` |

## 5. Next-step menu (prioritised, all research-only)

1. **Tate triptych resolution** (Q1) — inspect the two stitched panoramas at 100%; simultaneously draft the Tate Images quote request. Cheapest unblock of the hero-product question.
2. **Yale direct ingestion pass** (Q4) — one more gather-pipeline source; likely the difference between a 15-plate and a 25-plate folio pool.
3. **Market double-check sprint** (Q2–Q3) — manual browser pass over King & McGaw, Redbubble, eBay sold listings; half a day.
4. **Marquee-gap acquisitions** (Q5) — St. Louis and MFA Boston terms review.
5. **Community outreach note-drafting** (Q7) — non-committal introductions to the three micro-communities.
6. Anything else the operator directs.

## 6. Artifact inventory

| Artifact | Path | What it is |
| --- | --- | --- |
| Dataset | `data/john-martin-images.json` | 268 records, gathered 2026-10-01 |
| Gather pipeline | `scripts/gather-images.mjs` | Re-runnable: Commons walk + Met + Cleveland APIs |
| Documentation exporter | `scripts/export-docs.mjs` | Regenerates `04-image-catalog-full.md` from the dataset (`bun run scripts/export-docs.mjs`) |
| This corpus | `docs/*.md` | The exploration dossier (9 files + README) |
| Dashboard | `/` route ("The John Martin Archive") | Interactive companion: filter/search/detail/CSV export |
| Database | Prisma + SQLite (`ArtworkImage`) | Powers the dashboard APIs |
| GitHub mirror | https://github.com/Random1495701/JM-Crowdfunding (private) | Remote backup, synced after every session — see `08-backup-and-recovery.md` |
| Backup sync script | `scripts/backup.sh` | One-command commit + push to the mirror |
