# 02 · Legal & Licensing — Clearance Dossier

> **Exploration dossier** · October 2026
> Scope: what we may lawfully do with John Martin's work and with photographs of it, in the context of physical products sold internationally (primary markets: US, UK, EU).

---

## Verdict

**The project is legal.** The artworks are in the public domain worldwide, no estate exists, and faithful photographic reproductions of public-domain paintings carry no new copyright under US precedent. Every remaining legal question is a *sourcing discipline* question — which is solved by the tier system in `03-image-database.md` and the playbook in §7 below.

---

## 1. The artworks are public domain everywhere

- John Martin died in **1854**. Every relevant copyright term (life + 70 years in the EU/UK; the longest anywhere is life + 100 in a handful of jurisdictions) expired long ago.
- US: all works published before 1929 are public domain in the US; anything unpublished by an author dead since 1854 is likewise public domain.
- **No estate, foundation, or rights manager** claims the work. There is no counterpart to a foundation or artist licensing body to negotiate with or fear.

## 2. Photographs of the art — the Bridgeman principle

Museums assert rights over their photographic reproductions; US courts do not agree. **_Bridgeman Art Library v. Corel Corp._ (S.D.N.Y. 1999)** held that a photograph faithfully reproducing a two-dimensional public-domain artwork is not original enough to attract its own copyright — it is a copy, not a new work. This is the controlling commercial reality for our US sales.

Practical caveats we respect anyway:

- Some jurisdictions (notably the UK post-*Temple Island* line of cases on photographic originality) are less settled, and museums attach **click-through contractual terms** to image downloads from their websites.
- Our defence is structural: **we only take files from channels whose terms affirmatively permit reuse** (CC0 APIs, Wikimedia Commons, museums' own open-access programmes). We do not scrape British Museum or Tate image servers. Contract terms we never accepted cannot bind us.

## 3. Source policy matrix

This is the heart of the legal position. Only the first five rows feed the product line.

| Source | Image policy | Typical resolution | Tier | Use for products? |
| --- | --- | --- | --- | --- |
| **The Met — Open Access** | **CC0** (explicit, machine-readable) | up to 4,000 px | 1 | **Yes** |
| **Cleveland Museum of Art — Open Access** | **CC0** | large (pipeline filters ≥2,000 px) | 1 | **Yes** |
| **Yale Center for British Art** | Open access — "any purpose, without permission" | large (IIIF) | 1 | **Yes** (56 records already reached the dataset via Commons mirrors; direct ingestion is an enhancement, not a requirement) |
| **Wikimedia Commons** (incl. Google Art Project mirrors, Rijksmuseum photo-reproduction scans, museum uploads) | Public domain — faithful reproductions (per §2) | up to 28,659 px | 1 | **Yes** — verify each chosen file's own page (see §6.6) |
| **Rijksmuseum** (via Commons `Fotoreproductie` scans) | **CC0** (public-domain dedication) | ~5.7K px | 1 | **Yes** — the *Paradise Lost* mezzotint set (24 records) |
| **Tate** | Free images are public domain but **low-resolution (2–3K px)**; hi-res requires **paid Tate Images licensing** | 2–3K free / hi-res paid | 1 (limited) / paid | Free files: book/postcard scale only. Hi-res triptych giclées: budget a paid licence (see §8) |
| **British Museum** | **CC BY-NC-SA** — non-commercial only, downloads capped at 2,500 px | ≤2,500 px | 3 | **No.** Excluded from the pipeline by design; reference only |
| **Art UK mirrors on Commons** | Machine-read as public domain, but contributing museums' own terms vary | ~1,200 px | 1* | Re-verify each file before use (resolutions are below print grade anyway) |

## 4. The tier system (how the dataset encodes freedom of use)

Every one of the 268 catalogued records carries exactly one tier:

| Tier | Licence family | Count | Meaning for us |
| --- | --- | --- | --- |
| 1 · Free | Public Domain / CC0 | **237** | Sell anything, no conditions. Credit museums as courtesy |
| 2 · Attribution | CC BY / CC BY-SA | 31 | Commercial use possible with credit — but see §6.3 before relying on it |
| 3 · Non-commercial | CC BY-NC | 0 | Reference only |
| 4 · Unverified | — | 0 | Verify manually |

Zero Tier 3/4 records is not luck — it is the pipeline's design: only channels with affirmative open terms were queried.

## 5. Attribution and credit (professional practice, not legal duty)

For Tier 1 material no attribution is *legally* required. We will credit anyway, on every product, in this form:

> John Martin (1789–1854), *The Destruction of Tyre*, 1840. Image: Toledo Museum of Art via Wikimedia Commons.

Reasons: it is curatorially correct, it signals provenance discipline to collectors, and it defuses the "museum endorsement" question in §6.2 by being plainly factual.

## 6. Residual risk register

| # | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| 6.1 | **France: perpetual moral rights.** France grants artists' heirs perpetual *droit moral* (attribution + integrity). A French claim against a *foreign* seller of faithful PD reproductions is theoretically available | Low | Medium | Faithful reproduction only; always credit "John Martin, 1789–1854"; no derogatory or satirical alteration; avoid France-targeted advertising of any modified imagery. (We sell *through* the same channels any art publisher does) |
| 6.2 | **Implied museum endorsement.** Museums litigate trademark/endorsement confusion, not copyright | Low | Medium | Never use museum names or logos in marketing voice ("As seen at the Tate" is out). Factual credit lines (§5) are fine. No "official" or "in partnership with" language |
| 6.3 | **CC BY-SA share-alike trap.** 31 Tier 2 records: visitor photographs of the Louvre *Pandemonium* (CC BY-SA 2.0), Wellcome Collection engravings (CC BY 4.0), MFA Houston mezzotint scans at 900 px (CC BY-SA 4.0), and a few modern re-photographs. ShareAlike arguably attaches to derivatives — legally murky for physical prints | Low | Low | Policy: **Tier 2 is a reference layer only.** Every important work in Tier 2 has (or can get) a Tier 1 scan — e.g. the *Paradise Lost* plates exist as Rijksmuseum ~5.7K px CC0 scans, and *Pandemonium* itself has an 82 MP Tier 1 Louvre scan |
| 6.4 | **Contract/ToS on restricted portals** | n/a | n/a | Structural: we never accepted those terms. No scraping of British Museum or Tate image endpoints — ever |
| 6.5 | **Provenance of stitched uploads.** The two "Tríptico" panorama files on Commons (28,659 px and 18,570 px) are anonymous user-made stitches of the Tate triptych and the *Deluge* set | Medium | Medium | Inspect seams and effective per-panel resolution before any print use; if they fail, the Tate Images paid route (§8) applies |
| 6.6 | **Machine-read licences.** Licence data was captured at gather time (2026-10-01) and licences on individual Commons files do change | Medium | Low | Re-verify the licence page of every file at commit time; screenshot/archive the licence state with the production file |
| 6.7 | **Data-quality false positives.** e.g. one Met record ("Mug", dated 1707) cannot be by Martin (b. 1789) and slipped through the API filter | Certain (already found) | Negligible | Curated exclusions at production time; the dashboard's search makes these easy to spot |
| 6.8 | **Trademark in naming.** "Tate", "The Met" as words in factual copy are fine; logos and endorsement implication are not | Low | Low | Style-guide rule for all campaign copy |

## 7. The sourcing playbook (house rules)

1. **Tier 1 only** for anything we sell. Tier 2 for mood boards and comparisons.
2. When two equal scans exist, prefer **museum-direct CC0** (Met / Cleveland / Yale) over anonymous Commons uploads — cleaner provenance story for collectors.
3. **Archive the licence state** (screenshot of the file's licence page) alongside every production file, at commit time.
4. **Credit line on every product** (§5 form), no exceptions, including postcards.
5. **Faithful treatment only** — cropping and colour-faithful retouching fine; compositing, satire, or "restoration" beyond dust removal gets logged and reviewed (also protects against 6.1).
6. If a hero work exists only as a low-res free file, **price the paid licence before the product is promised** in any campaign.

## 8. The one place money may change hands: Tate Images

The three Tate triptych panels — *The Great Day of His Wrath*, *The Last Judgement*, *The Plains of Heaven* — are the emotional core of any John Martin product line. Free Commons scans of the individual panels are 2.2–3.1K px: fine for book plates and postcards, **insufficient for large giclée**.

Options, in order of preference:

1. **Stitched Commons panoramas** (free, 28,659 px combined) — if seam quality and per-panel resolution survive inspection (§6.5).
2. **Tate Images commercial licence** for the three hi-res files — request a quote; treat as a line item in the folio P&L (typical museum image licensing runs low-three-figures per file for limited-edition print runs; do not promise numbers until the quote arrives).
3. **Re-scope the product** — use the mezzotint axis (`03 § The mezzotint axis`) for large-format panels instead.

All three routes are legal; the choice is a quality-versus-margin decision, not a legal one.
