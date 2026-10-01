# 01 · Project Brief — The John Martin Catalogue

> **Exploration dossier** · October 2026 · Owner: Nerses Malakjan ([nerses.xyz](https://www.nerses.xyz))
> **Working mode:** research & documentation only. Nothing gets built unless explicitly requested. The interactive dashboard at `/` ("The John Martin Archive") is a research companion, not a product.

---

## 1. The operator

One-person agency practice — marketing, content, product design, and management run by a single operator. **Cumulative crowdfunding track record of more than $500,000 USD across Kickstarter and BackerKit campaigns** (the complete tally is still being compiled). This matters because the core risk of this project is not design or campaign execution — it is *sourcing legality and material quality*, which is exactly what this dossier resolves.

## 2. The subject

**John Martin (1789–1854)** — English painter of the "apocalyptic sublime". In his lifetime he was arguably the most popular painter in Britain: vast biblical catastrophes (the fall of Babylon, the Flood, the Last Judgement) exhibited in theatrically lit one-man shows that working-class audiences paid admission to see. The establishment hated him — Ruskin dismissed his work — and after his death his reputation collapsed, only to be rehabilitated by the **Tate's 2011–12 "John Martin: Apocalypse" retrospective**.

He was also:

- a **mezzotint engraver** of genius who published his own plates, most famously the *Paradise Lost* series (1824–27) sold by subscription in parts — essentially a 19th-century crowdfunding campaign;
- the designer of **London sewage and ventilation schemes** (his engineering plans were seriously discussed in Parliament);
- the visual ancestor of **disaster cinema and epic science-fiction scenery**;
- the brother of **Jonathan Martin**, the arsonist who burned York Minster in 1829 — one of the great Gothic publicity events of the century.

That stack of story material is a marketer's dream. See `05-market-landscape.md § Narrative assets`.

## 3. The thesis

A **monograph-style product catalogue** — not an art book about John Martin, but a *product line built directly from his catalogue*, positioned like premium limited-edition programmes (the reference point is the James Jean tier of the market):

1. **The Elephant Folio** — an unbound art book: loose, framable plates in a solander case, numbered edition of 500–1,000.
2. **Premium limited giclée prints** — editions of 100–300, priced $90–450.
3. **Postcard / small-format set** — the $25–35 entry point.

Stretch concepts under consideration: tarot/oracle deck (*The Tower* = *The Great Day of His Wrath*), puzzles, panorama scrolls, gold-foil screen prints, backlit LED pieces. Detail in `06-product-and-crowdfunding.md`.

## 4. The two feasibility questions

The entire exploration phase exists to answer these before any capital is committed:

| Question | Verdict | Where it is settled |
| --- | --- | --- |
| **Is this legal?** | **Yes — with conditions.** Martin died in 1854; the work is public domain worldwide, and faithful reproductions carry no new copyright. The conditions are all about *which source files* we use. | `02-legal-and-licensing.md` |
| **Is the material available at sufficient quality?** | **Yes, broadly solved — with named gaps.** 268 images gathered, 237 fully unrestricted, 84 of them print-ready at ≥3,000 px, 15 at elephant-folio scale. Gaps: the Tate triptych panels and two marquee paintings. | `03-image-database.md` + `04-image-catalog-full.md` |

## 5. Document map

| Document | What it contains |
| --- | --- |
| `01-project-brief.md` | This file — mission, subject, thesis, status |
| `02-legal-and-licensing.md` | Copyright status, museum-by-museum policy matrix, residual risk register, sourcing playbook |
| `03-image-database.md` | Analysis of the 268-image dataset: freedom tiers, resolution ladder, marquee works, gaps, acquisition roadmap |
| `04-image-catalog-full.md` | The complete, auto-generated inventory of all 268 records, tiered by freedom of use |
| `05-market-landscape.md` | Competitive layers, whitespace thesis, audiences, narrative assets |
| `06-product-and-crowdfunding.md` | Product architecture mapped to available scans, campaign blueprint, decision gates |
| `07-research-log.md` | Methods, tool quirks, confidence ledger, open questions, next-step menu |

Companion artifacts (not documentation): the dataset `data/john-martin-images.json`, the gather pipeline `scripts/gather-images.mjs`, this documentation exporter `scripts/export-docs.mjs`, and the dashboard at `/`.

## 6. Status & headline numbers

| Metric | Value |
| --- | --- |
| Images catalogued | **268** |
| Fully unrestricted (Tier 1) | **237** (88%) |
| Attribution-required (Tier 2) | 31 (reference layer) |
| Non-commercial / unverified | 0 / 0 |
| Print-ready (≥3,000 px wide, Tier 1) | **84** |
| Elephant-folio scale (≥6,000 px, Tier 1) | **15** |
| Largest scan | 28,659 px — *The Last Judgement* triptych panorama (168.7 MP) |

## 7. What must still be true before committing capital

1. Market pricing check completed (King & McGaw gap; see `05 § Open questions`).
2. Tate Images quote for hi-res triptych files received and priced into the folio P&L (see `03 § Acquisition roadmap`).
3. Physical sample prints from at least two Tier 1 scans approved.
4. Community pulse validated (wojm.org.uk, Haydon Bridge, Milton readership; see `05 § Audiences`).

Decision gates are specified in `06 § Decision gates`.
