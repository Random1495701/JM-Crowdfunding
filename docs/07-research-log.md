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
| 6 — Quantification pass | Close the audit's top gaps: campaign comparables (D2) + premium retail benchmarks (D1) | `docs/10-market-benchmarks.md` — verified price ladder ($15–54 commodity → $449–5,990 premium band → £1.5M originals), two verified campaign comparables (TFTL $321,680/3,890; Electric State ≈$375K/5,008 at 15.6× goal), first-mover negative finding; campaign base case recalibrated $120–350K; G1 closed for planning; patches to 05/06/07/09/README |

## 2. Tooling quirks (so future sessions don't re-trip)

| Tool / channel | Quirk | Workaround adopted |
| --- | --- | --- |
| `z-ai` CLI `web_search` / `page_reader` | Frequent **429 rate limits** | Sleep 30–90 s between calls; batch questions per call |
| Wikimedia Commons & Met collection APIs | No rate-limit problems at all | **Direct curl** became the preferred channel — this is how the gather pipeline works |
| Kickstarter discover/campaign pages | JS-rendered; static fetch returns a 5.7KB challenge page — **and (2026-10-01) Cloudflare also defeats the rendered headless browser** | Campaign totals verified via search snippets instead — see the dedicated row below |
| King & McGaw catalogue | JS search — but `opensearch.xml` at the site root exposes the search template `/prints?q=` | Read `opensearch.xml` first for any retail site; category-filtered pages (`?category=pre-1900&q=…`) are static and parseable |
| Fine Art America | 429s direct curl | Commodity data from Etsy/press instead; manual browse if needed |
| **Kickstarter pages (2026-10-01)** | Cloudflare challenge defeats static fetch **and** the rendered headless browser | **Google's index carries KS page text** — search snippets ("N backers pledged $X") are the reliable channel for campaign totals; Hyperstarter tracker corroborates; The Verge's contemporaneous reports carry goals/tier prices |
| **eBay sold listings / Etsy / wojm.org.uk / Kicktraq (2026-10-01)** | All bot-walled (captcha / "unusual activity" / JS verification / 403) | eBay *live* prices surface in search snippets; wojm check folded into G4 outreach; demand census (D3) needs manual passes |
| **LUMAS (2026-10-01)** | Renders fine in the browser, but prices live in lazy-loaded visuals, not innerText | **Browser + VLM-on-screenshot extraction** — a proven retail-scanning technique (see `10 §4`) |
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
- **[2026-10-01, session 6] LUMAS premium retail band:** bestsellers US$449–5,990 (top SKU $9,490), editions ~100–250, "Masters" = hand-signed living artists only — live-page render + vision extraction (`10 §2`).
- **[2026-10-01, session 6] Martin commodity prices:** eBay *Great Day* canvas US$43–54; Amazon poster class ~$15–25; art.com/Pictorem/quipham/wahooart all carry Martin POD (`10 §1`).
- **[2026-10-01, session 6] Campaign comparables:** Stålenhag *Tales from the Loop* $321,680 / 3,890 backers (KS page text via search index); *The Electric State* SEK 3,112,511 ≈ $370–380K / 5,008 backers / 15.6× goal (KS text + Hyperstarter + The Verge goal cross-check); *Electric State* tier structure ~$41 book + limited edition/prints tiers (The Verge) (`10 §3`).
- **[2026-10-01, session 6] KS Art category macro:** $100M+ pledged by 2M+ backers, 12,800+ works (Kickstarter's own milestone post, Aug 2018).

**Assumed (reasonable, needs one confirmation pass before commercial print):**
- The stitched Commons panoramas' print quality (seams, per-panel resolution).
- Machine-read licences remain accurate at production time (files do occasionally change licence on Commons).
- Stålenhag campaign totals — *two now verified* (TFTL, Electric State); the *Things from the Flood* and *Labyrinth* campaigns' totals remain unverified.
- Glenn Brown sale circumstances (price corroborated ×2; auction house/date not yet independently confirmed).
- SEK→USD conversion for the *Electric State* total (≈$370–380K at July-2017 rates; goal cross-checked via The Verge's $23,494 figure).
- *Tales from the Loop* campaign year (2014 vs 2015 — total is verified, the year is cosmetic).
- Amazon Martin poster price band (~$15–25 class from category norms; listing presence verified).
- LUMAS edition-size range (~100–250 — consistent with SKU examples, not exhaustively counted).

**Open (explicitly unresolved):**
- Tate Images quote for hi-res triptych files.
- ~~Our-tier sold-price benchmarks + comparable campaign totals~~ **substantially closed session 6** (`10`) — residuals: eBay sold-history, BackerKit-era cohort records (R1/R2 in `10 §5`).
- Sadak open scan (St. Louis terms unknown).
- Full operator crowdfunding tally.
- Demand-side sizing (D3 — wojm.org.uk bot-walled; community census folds into G4 outreach).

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

*Re-prioritised session 6 — the D1/D2 benchmark items are done (`10`); the frontier is now demand sizing and the pricing model:*

1. **D3 demand census** — community sizes and demand signals per audience segment; wojm.org.uk is bot-walled so its check folds into G4 outreach.
2. **S1 pricing model** — campaign $90–450 → retail $350–900 → deluxe folio $900–1,200, three scenarios per product (`10 §2`).
3. **S2 unit-economics skeleton** — per-tier COGS/break-even with placeholder inputs; G3 proofs double as vendor quotes.
4. **Tate triptych resolution** (Q1) — inspect the two stitched panoramas at 100%; draft the Tate Images quote request. Still the cheapest unblock of the hero-product question.
5. **Yale direct ingestion pass** (Q4) — one more gather-pipeline source; likely the difference between a 15-plate and a 25-plate folio pool.
6. **R2 BackerKit-era comparables** — manual browse of BackerKit's own platform cohort (2024–26).
7. **Community outreach note-drafting** (Q7) — non-committal introductions to the three micro-communities.
8. **Marquee-gap acquisitions** (Q5) — St. Louis and MFA Boston terms review.
9. Anything else the operator directs.

## 6. Artifact inventory

| Artifact | Path | What it is |
| --- | --- | --- |
| Dataset | `data/john-martin-images.json` | 268 records, gathered 2026-10-01 |
| Gather pipeline | `scripts/gather-images.mjs` | Re-runnable: Commons walk + Met + Cleveland APIs |
| Documentation exporter | `scripts/export-docs.mjs` | Regenerates `04-image-catalog-full.md` from the dataset (`bun run scripts/export-docs.mjs`) |
| This corpus | `docs/*.md` | The exploration dossier (10 files + README) |
| Dashboard | `/` route ("The John Martin Archive") | Interactive companion: filter/search/detail/CSV export |
| Database | Prisma + SQLite (`ArtworkImage`) | Powers the dashboard APIs |
| GitHub mirror | https://github.com/Random1495701/JM-Crowdfunding (private) | Remote backup, synced after every session — see `08-backup-and-recovery.md` |
| Backup sync script | `scripts/backup.sh` | One-command commit + push to the mirror |
