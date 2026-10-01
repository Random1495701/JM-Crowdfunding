# The John Martin Catalogue Project — Exploration Dossier

> Research corpus for a monograph-style product line built from **John Martin (1789–1854)** — unbound folio, limited giclée editions, and postcards.
> **Working mode: exploration & documentation only.** Unless explicitly requested, nothing gets built; we explore and write cohesive `.md`s. The dashboard at `/` is a research companion, not a product.

Owner: Nerses Malakjan ([nerses.xyz](https://www.nerses.xyz)) · Corpus compiled October 2026

---

## Headline verdicts

| Question | Verdict |
| --- | --- |
| Is it legal? | **Yes, with conditions** — the work is public domain worldwide; the conditions are sourcing discipline, codified as a four-tier freedom-of-use system |
| Is the material available? | **Yes, broadly solved** — 268 images catalogued; 237 fully unrestricted; 84 print-ready at ≥3,000 px; 15 at elephant-folio scale |
| Is there a market gap? | **The premium limited-edition layer is vacant** (commodity posters and museum POD exist; no numbered, certified editions) — and the gap is now **measured**: Martin sells at $15–54 today, museum retail and premium editions carry zero of his works, originals sit at £1.5M+ (`10`) |

## The corpus

| Document | Read it for |
| --- | --- |
| [`01-project-brief.md`](01-project-brief.md) | Mission, the subject in one page, product thesis, status |
| [`02-legal-and-licensing.md`](02-legal-and-licensing.md) | Verdict, source policy matrix, risk register, the sourcing playbook |
| [`03-image-database.md`](03-image-database.md) | Analysis: resolution ladder, marquee works, named gaps, acquisition roadmap |
| [`04-image-catalog-full.md`](04-image-catalog-full.md) | Complete inventory — all 268 records, tiered by freedom of use *(auto-generated)* |
| [`05-market-landscape.md`](05-market-landscape.md) | Competitive layers, audiences, the story stack, open market questions |
| [`06-product-and-crowdfunding.md`](06-product-and-crowdfunding.md) | Product architecture, precedents, campaign blueprint, decision gates |
| [`07-research-log.md`](07-research-log.md) | Methods, tool quirks, confidence ledger, next-step menu |
| [`08-backup-and-recovery.md`](08-backup-and-recovery.md) | GitHub mirror: sync & restore procedures, credential handling |
| [`09-market-plan-audit.md`](09-market-plan-audit.md) | Market-planning audit: fresh findings, gap register, improvements, scope-expansion options |
| [`10-market-benchmarks.md`](10-market-benchmarks.md) | The quantification pass: verified price ladder, LUMAS premium band, campaign comparables, expectation calibration |

## Dataset snapshot (gathered 2026-10-01)

| | |
| --- | --- |
| Records | 268 |
| Freedom tiers | 237 free · 31 attribution · 0 non-commercial · 0 unverified |
| Print-ready (≥3,000 px, Tier 1) | 84 |
| Elephant-folio scale (≥6,000 px, Tier 1) | 15 |
| Largest scan | 28,659 px — *The Last Judgement* triptych panorama (168.7 MP) |
| Top institutions | Yale Center for British Art (56) · Louvre (22) · Cleveland (11) · Laing (11) · The Met (10) |

Interactive browsing, per-record credit lines and CSV export: the **John Martin Archive** dashboard at `/`. To regenerate the catalog document after any dataset update: `bun run scripts/export-docs.mjs`.

## Glossary

- **Tier (1–4)** — freedom-of-use classification of an image file: 1 = PD/CC0 (sell anything), 2 = CC BY/BY-SA (credit, murky for prints), 3 = NC (reference only), 4 = unverified.
- **Print class** — the ISO paper size a scan supports at 300 dpi on its longest edge (A4 → A0, then "elephant folio" ≈ ≥91 cm).
- **The mezzotint axis** — the strategy of building premium product from Martin's own mezzotints (deep, high-res, Tier 1 scans) rather than the oil paintings, sidestepping the Tate hi-res problem.
- **GAP mirror** — a Google Art Project scan mirrored on Wikimedia Commons; typically the largest freely available version of a museum-held painting.
- **Stitched panorama** — an anonymous Commons upload joining several panels into one file; print use requires seam inspection.
