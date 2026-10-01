# 03 · The Image Database — Analysis

> **Exploration dossier** · October 2026
> Companion documents: the complete record-level inventory is `04-image-catalog-full.md` (auto-generated); the interactive browser is the dashboard at `/`. This file is the analysis: what we have, what it is worth, what is missing, and what to acquire next.

---

## 1. What exists

A verified dataset of **268 images of works by (or after) John Martin**, gathered on 2026-10-01 by a re-runnable pipeline (`scripts/gather-images.mjs`) from three channels that expose affirmatively open, machine-readable terms:

| Source | Records | Notes |
| --- | --- | --- |
| Wikimedia Commons | 257 | Recursive walk of 20 categories: paintings, prints, drawings, Google Art Project mirrors, *Paradise Lost* illustrations, per-museum subcategories, Statens Museum for Kunst |
| The Met Open Access API | 5 | Filtered by Wikidata Q937096 (our Martin), CC0 |
| Cleveland Museum of Art API | 6 | CC0, ≥2,000 px filter |

Ingestion deliberately **excluded** the British Museum (non-commercial terms) and Tate image servers (restricted terms) — see `02-legal-and-licensing.md`.

Every record carries: work title, artist, year, category, medium, institution, source URL, image/thumbnail URLs, pixel dimensions, megapixels, print size at 300/150 dpi, ISO print class, **freedom-of-use tier**, licence name and URL, credit line, and provenance notes.

## 2. Headline numbers

| Metric | Value |
| --- | --- |
| Total records | **268** |
| Tier 1 — unrestricted (PD / CC0) | **237** (88%) |
| Tier 2 — attribution (CC BY / BY-SA) | 31 (reference layer) |
| Tier 3 / Tier 4 | 0 / 0 |
| ≥2,000 px wide | 127 |
| ≥3,000 px wide ("print-ready") | 103 |
| ≥4,000 px wide ("large-format") | 80 |
| ≥6,000 px wide ("elephant-folio") | **15 — all Tier 1** |
| Tier 1 AND ≥3,000 px | **84** |
| Institution identified | 171 (unknown: 97) |
| Largest scan | 28,659 × 5,887 px — *The Last Judgement* triptych panorama (168.7 MP) |

**By category:** paintings 127 · drawings & watercolours 62 · prints/mezzotints 42 · book illustrations 26 · after/followers 7 · portraits & ephemera 3 · uncategorised 1.

**By print class (@300 dpi):** below A4 148 · A4 29 · A3 32 · A2 48 · A1 7 · A0 2 · elephant folio 2.

**Top holding institutions:** Yale Center for British Art 56 · Musée du Louvre 22 · Cleveland Museum of Art 11 · Laing Art Gallery (Newcastle) 11 · The Met 10 · Wellcome Collection 9 · Art UK mirrors 9 · Tate 7 · National Gallery of Art, Washington 7 · MFA Houston 5 · Statens Museum for Kunst 4 · V&A 4 · plus singletons (Getty, Toledo, Royal Collection, Tabley House, Glasgow, Scottish National Gallery).

## 3. What the resolution ladder means for the product line

| Product | Required scan width | Available today (Tier 1) | Verdict |
| --- | --- | --- | --- |
| Postcards, book plates | ≥1,200 px | 200+ | Saturated — even small scans serve |
| A3 giclée / small prints | ≥3,000 px | **84** | Deep catalogue — the giclée tier is already viable |
| A2–A1 giclée editions | ≥4,000–6,000 px | 69–15 | The premium tier has a real (if curated) catalogue |
| Elephant-folio loose plates | ≥6,000 px | **15** | Exactly enough for a 12–15 plate folio **today**; Yale direct ingestion (§7) widens it |

## 4. The elephant fifteen — folio-capable scans (≥6,000 px, all Tier 1)

| Work | Year | Institution | Pixels | MP |
| --- | --- | --- | --- | --- |
| *The Last Judgement* triptych — stitched panorama | 1853 | Tate (file on Commons) | 28,659 × 5,887 | 168.7 |
| *The Deluge* set — stitched panorama ("Tríptico del Diluvio") | 1840 | — (Commons upload) | 18,570 × 4,046 | 75.1 |
| *The Destruction of Pharaoh's Host* | 1833 | J. Paul Getty Museum | 11,093 × 7,627 | 84.6 |
| *Pandemonium* | 1841 | Musée du Louvre | 10,714 × 7,663 | 82.1 |
| *The Valley of the Tyne* | 1842 | Cleveland (CC0) | 7,753 × 3,742 | 29.0 (×2 scans) |
| *Kensington Gardens* | 1815 | — (Commons, GAP-class) | 7,290 × 4,819 / 7,152 × 4,675 / 6,007 × 3,979 | 35.1 / 33.4 / 23.9 |
| *Calvary* | 1830 | — (Commons) | 7,140 × 4,351 | 31.1 |
| "Díptico de las dos ciudades" (Louvre diptych panorama) | 1841 | Musée du Louvre | 7,345 × 2,527 | 18.5 |
| *Belshazzar's Feast* (oil) | 1820 | Private collection (via Commons) | 7,119 × 4,764 | 33.9 |
| *The Deluge* | 1834 | — (Commons, GAP-class) | 6,767 × 4,404 | 29.8 |
| *Joshua Commanding the Sun to Stand Still upon Gibeon* | 1840 | National Gallery of Art, Washington | 6,554 × 4,944 | 32.4 |
| *The Destruction of Tyre* | 1840 | Toledo Museum of Art | 6,198 × 4,745 | 29.4 |

> **Caution on the two stitched panoramas and the diptych file:** these are anonymous user-made composites. Before any print use: inspect seams, confirm effective per-panel resolution (the 28,659 px triptych implies ≈9.5K px per panel *if* stitched from full-resolution sources — verify), and re-check the file's licence page. If they fail inspection, the Tate Images paid route covers the triptych (`02 §8`).

## 5. Marquee works in the dataset (the collection spine)

The works a John Martin product line is *about*, with the best current free scan:

| Work | Best free scan | Product fit |
| --- | --- | --- |
| ***Belshazzar's Feast*** (oil, 1820, private collection) | 7,119 × 4,764 — Tier 1 | **Full-range hero**: folio plate through A1 giclée. The painting's mezzotint (1826) exists as two 4,000 px CC0 scans (Met and NGA 56798) — the same composition in Martin's own print |
| ***Pandemonium*** (Louvre) | 10,714 × 7,663 — Tier 1 | **Full-range hero** — A0+ capability, museum-grade scan |
| ***The Destruction of Pharaoh's Host*** (Getty) | 11,093 × 7,627 — CC0 | **Full-range hero** — the largest single-painting scan in the dataset |
| ***Joshua Commanding the Sun…*** (NGA Washington) | 6,554 × 4,944 — Tier 1 | Folio-capable; also a Met drawing version (1,858 px, CC0, book scale) |
| ***The Deluge*** | 6,767 × 4,404 + 18,570 px stitched set | Folio-capable; Yale holds the prime version (see §7) |
| ***The Destruction of Tyre*** (Toledo) | 6,198 × 4,745 — Tier 1 | Folio-capable |
| **The Tate triptych** — *Great Day of His Wrath* (3,136 × 2,023), *The Last Judgement* (2,266 × 1,364), *Plains of Heaven* (2,248 × 1,440) | Individual panels 2.2–3.1K px | Book plates and postcards now; **large giclée blocked pending §6 routes** |
| ***The Destruction of Pompeii and Herculaneum*** (Tate) | 2,012 × 1,252 | Book/postcard scale only |
| ***The Bard*** | 4,800 × 6,000 | A2 giclée, portrait format |
| ***The Eve of the Deluge*** (Royal Collection) | 1,500 × 977 | Book scale |
| ***Satan Arousing the Fallen Angels*** (*Paradise Lost* plate) | 2,120 × 3,001 | Book / small print scale |
| ***Paradise Lost* mezzotint series** | **24 Rijksmuseum photo-reproduction scans at ~4,964–5,736 px, all Tier 1** | **The mezzotint axis** — see §5.1 |
| ***Coronation of Queen Victoria*** | 1,203 × 1,536 | Book scale |
| *Apocalypse* (Tate, with frame) | 3,109 × 2,179 | A3 print |

### 5.1 The mezzotint axis

Martin was his own best engraver, and his mezzotints — not the oils — were what made him a household name (the *Paradise Lost* series was issued by subscription 1824–27: **the original version of our crowdfunding model**, see `06 § Precedents`).

The dataset contains **42 prints, 26 book illustrations, and 24 Rijksmuseum ~5.7K px plates** — a coherent, museum-scattered but digitally deep spine of *Martin's own graphic work*, at a resolution that supports A2+ giclée. Two premium-product implications:

1. A **"mezzotint edition" giclée series** can ship today entirely on Tier 1 material.
2. The folio's plates can interleave oils and mezzotints — the mezzotints sidestep the Tate hi-res problem entirely.

## 6. Weaknesses and gaps (named, not vague)

| Gap | Detail | Severity |
| --- | --- | --- |
| **Tate triptych panels** | Individual free scans 2.2–3.1K px — below large-giclée grade; stitched panorama needs inspection | **High** (hero works) — see routes in `02 §8` |
| ***Sadak in Search of the Waters of Oblivion*** | **Zero records captured.** St. Louis Art Museum holds the painting; no usable open scan surfaced in the Commons walk; the famous mezzotint version likewise not captured | **High** — marquee early-career work |
| ***The Seventh Plague of Egypt*** | Only 1,600 px (painting) and 560 px (print) scans; MFA Boston's painting not captured | Medium-high |
| *The Fallen Angels* (Tate, 1841) | Not captured under a matching title — verify whether a usable file exists on Commons | Medium |
| Institution unknown | 97 records lack structured holding-institution metadata (mostly Commons uploads) | Low (curatorial friction, not a legal issue) |
| Stitched-file provenance | §4 caution | Medium |
| False positives | "Mug" (1707, Met) cannot be by Martin; excluded at production time | Negligible (known) |
| Art UK mirrors | ~1,200 px ceiling; below print grade | Low |

## 7. Acquisition roadmap (next gathering passes)

| Priority | Target | Route | Expected yield |
| --- | --- | --- | --- |
| **P1** | **Yale Center for British Art direct** (IIIF / open-access portal) | collections.britishart.yale.edu — "any purpose, without permission" | The Paul Mellon bequest is the deepest Martin mezzotint holding anywhere; 56 records already reached us via mirrors — direct ingestion adds resolution and completeness, likely several new folio-capable files (*The Deluge* prime version) |
| **P1** | **Tate triptych decision** | Inspect stitched panoramas → if inadequate, request Tate Images quote | Unblocks or prices the hero giclées |
| P2 | *Sadak* | Check St. Louis Art Museum image terms; source the mezzotint impression from open holders | A marquee work returns to the pool |
| P2 | *The Seventh Plague* | MFA Boston collection API / open images | Upgrade 1,600 px → print-grade |
| P3 | Wellcome Collection API; Laing Art Gallery; V&A; SMK; Glasgow direct portals | Per-collection terms review (Wellcome is typically CC BY — attribution tier) | Depth in drawings & watercolours |
| P3 | Royal Collection (*Eve of the Deluge* hi-res) | RCIN licensing (likely paid) | Nice-to-have |

## 8. Data hygiene protocol before any print run

1. **Re-verify the licence page** of every selected file; archive a screenshot with the production file (`02 §6.6`).
2. **Confirm institution** via the source page for any record whose institution field is "—".
3. **Inspect stitched files** at 100% zoom: seams, effective per-panel pixels, compression artefacts.
4. **Exclude flagged false positives** ("Mug" et al.) from production manifests.
5. **Colour-check** against the museum's own colour reference where the source is a museum scan; log any retouching (keeps us inside the faithful-reproduction posture of `02 §7`).
6. Record gather date + file hash in a production manifest so every printed plate is traceable to an exact source file state.

All of this is operational discipline — nothing above threatens the core legality verdict.
