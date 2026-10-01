#!/usr/bin/env node
/**
 * Export the John Martin image dataset to the documentation catalog.
 *
 * Reads:   data/john-martin-images.json   (produced by scripts/gather-images.mjs)
 * Writes:  docs/04-image-catalog-full.md  (the complete freedom-of-use inventory)
 * Prints:  aggregate stats as JSON to stdout (for weaving into hand-written docs)
 *
 * Re-run after any dataset update:  bun run scripts/export-docs.mjs
 *
 * This is documentation tooling, not application code — the interactive
 * companion for this data is the dashboard at `/`.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = path.join(root, "data", "john-martin-images.json");
const outDir = path.join(root, "docs");
const outPath = path.join(outDir, "04-image-catalog-full.md");

const raw = JSON.parse(readFileSync(dataPath, "utf8"));
const images = raw.images;

/* ---------------------------------------------------------------- taxonomy */

const TIER_ORDER = ["free", "attribution", "noncommercial", "restricted"];
const TIER_HEADINGS = {
  free: "Tier 1 — Unrestricted · Public Domain / CC0",
  attribution: "Tier 2 — Attribution required · CC BY / CC BY-SA",
  noncommercial: "Tier 3 — Non-commercial only · CC BY-NC",
  restricted: "Tier 4 — Unverified / special terms",
};
const TIER_SHORT = {
  free: "T1 Free",
  attribution: "T2 Attribution",
  noncommercial: "T3 NC",
  restricted: "T4 Verify",
};
const TIER_INTRO = {
  free:
    "Any purpose, including commercial products. No permission or attribution is legally required — though crediting the source museum is professional courtesy (every record in the dashboard carries a ready-made credit line).",
  attribution:
    "Commercial use is permitted if the licensor is credited. **ShareAlike (CC BY-SA) variants additionally require derivatives to carry the same licence** — for physical print products this is legally murky, so treat Tier 2 as a reference layer and prefer Tier 1 scans of the same works for anything we sell.",
  noncommercial:
    "Free for non-commercial use only. These cannot be used in products for sale without separate licensing. Kept for reference and comparison only.",
  restricted:
    "No machine-readable open licence could be verified. Confirm terms manually on the source page before any use.",
};
const CATEGORY_LABELS = {
  painting: "Painting",
  print: "Print / mezzotint",
  drawing: "Drawing / watercolour",
  "book-illustration": "Book illustration",
  after: "After / follower",
  related: "Portrait / ephemera",
  other: "Uncategorised",
};
const PLATFORM_LABELS = {
  "wikimedia-commons": "Wikimedia Commons",
  met: "The Met (CC0)",
  cleveland: "Cleveland Museum of Art (CC0)",
};
const PRINT_CLASS_LABELS = {
  Small: "Below A4",
  A4: "A4",
  A3: "A3",
  A2: "A2",
  A1: "A1",
  A0: "A0",
  Elephant: "Elephant folio",
};
const PRINT_CLASS_ORDER = ["Small", "A4", "A3", "A2", "A1", "A0", "Elephant"];

/* ----------------------------------------------------------------- helpers */

const esc = (v) =>
  String(v ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .trim();

const trunc = (s, n = 90) =>
  s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;

const safeUrl = (u) =>
  String(u).replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/\s/g, "%20");

const fmt = (n) => Number(n).toLocaleString("en-US");

const dims = (r) => `${fmt(r.width)} × ${fmt(r.height)}`;

function printCell(r) {
  const label = PRINT_CLASS_LABELS[r.printClass] ?? r.printClass ?? "—";
  if (r.printClass === "Small" || !r.print300Mm) return label;
  return `${label} · ${Math.round(r.print300Mm / 10)} cm`;
}

function row(r, i, { withTier = false } = {}) {
  const title = trunc(esc(r.workTitle || r.fileTitle));
  const cells = [
    String(i),
    `[${title}](${safeUrl(r.sourceUrl)})`,
    r.year ? esc(r.year) : "—",
    CATEGORY_LABELS[r.category] ?? esc(r.category),
    r.institution ? trunc(esc(r.institution), 40) : "—",
    dims(r),
    r.megapixels ? r.megapixels.toFixed(1) : "—",
    printCell(r),
    esc(r.licenseName),
  ];
  if (withTier) cells.splice(3, 0, TIER_SHORT[r.licenseTier] ?? esc(r.licenseTier));
  return `| ${cells.join(" | ")} |`;
}

const tableHeader = (withTier = false) => {
  const cols = withTier
    ? ["#", "Work", "Year", "Tier", "Category", "Institution", "W × H (px)", "MP", "Print @300 dpi", "Licence"]
    : ["#", "Work", "Year", "Category", "Institution", "W × H (px)", "MP", "Print @300 dpi", "Licence"];
  return `| ${cols.join(" | ")} |\n| ${cols.map(() => "---").join(" | ")} |`;
};

/* ------------------------------------------------------------------- stats */

const count = (fn) => images.filter(fn).length;
const byKey = (key) =>
  images.reduce((acc, r) => {
    const k = r[key] ?? "unknown";
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});

const byTier = byKey("licenseTier");
const byCategory = byKey("category");
const bySource = byKey("sourcePlatform");
const byPrintClass = byKey("printClass");

const institutions = byKey("institution");
const topInstitutions = Object.entries(institutions)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 15);

const topByMP = [...images]
  .sort((a, b) => b.megapixels - a.megapixels)
  .slice(0, 30)
  .map((r) => ({
    title: trunc(r.workTitle, 70),
    tier: r.licenseTier,
    institution: r.institution,
    width: r.width,
    height: r.height,
    megapixels: r.megapixels,
    printClass: r.printClass,
  }));

const stats = {
  gatheredAt: raw.gatheredAt,
  total: images.length,
  byTier,
  byCategory,
  bySource,
  byPrintClass,
  widthAtLeast: {
    2000: count((r) => r.width >= 2000),
    3000: count((r) => r.width >= 3000),
    4000: count((r) => r.width >= 4000),
    6000: count((r) => r.width >= 6000),
  },
  freeAndWidthAtLeast: {
    2000: count((r) => r.licenseTier === "free" && r.width >= 2000),
    3000: count((r) => r.licenseTier === "free" && r.width >= 3000),
    4000: count((r) => r.licenseTier === "free" && r.width >= 4000),
    6000: count((r) => r.licenseTier === "free" && r.width >= 6000),
  },
  institutionsKnown: count((r) => r.institution),
  institutionsUnknown: count((r) => !r.institution),
  topInstitutions,
  topByMP,
};

/* --------------------------------------------------------------- markdown */

const generated = new Date().toISOString().slice(0, 10);
const gathered = (raw.gatheredAt ?? "").slice(0, 10);

let md = "";
md += `# 04 · The John Martin Image Catalog — Complete Inventory\n\n`;
md += `> **Auto-generated** from \`data/john-martin-images.json\` by \`scripts/export-docs.mjs\`.\n`;
md += `> Dataset gathered: **${gathered}** · Catalog generated: **${generated}** · Records: **${images.length}**\n`;
md += `> Sources: Wikimedia Commons (recursive category walk) · The Met Open Access API (CC0) · Cleveland Museum of Art Open Access API (CC0)\n`;
md += `> Re-run after any dataset update: \`bun run scripts/export-docs.mjs\`. Hand-written analysis lives in \`03-image-database.md\`.\n\n`;
md += `Interactive companion: the **John Martin Archive** dashboard (project root, route \`/\`) — filter, search, inspect per-record credit lines and export CSV.\n\n`;
md += `---\n\n`;

md += `## How to read this catalog\n\n`;
md += `### Freedom-of-use tiers\n\n`;
md += `| Tier | Licence family | May we sell products from it? | Conditions |\n`;
md += `| --- | --- | --- | --- |\n`;
md += `| **1 · Free** | Public Domain / CC0 | **Yes — unrestricted** | None legally; credit museums as courtesy |\n`;
md += `| **2 · Attribution** | CC BY / CC BY-SA | Conditionally | Credit the licensor; CC BY-SA adds share-alike on derivatives — legally murky for prints, prefer Tier 1 scans |\n`;
md += `| **3 · Non-commercial** | CC BY-NC | **No** | Reference only |\n`;
md += `| **4 · Unverified** | — | Verify first | Confirm terms on the source page manually |\n\n`;
md += `### Print classes (@300 dpi, longest edge)\n\n`;
md += `| Class | Longest edge | Typical product fit |\n`;
md += `| --- | --- | --- |\n`;
md += `| Below A4 | < 21 cm | Reference only, or upscaled book thumbnails |\n`;
md += `| A4 / A3 | 21–42 cm | Postcards, book plates, small giclée |\n`;
md += `| A2 / A1 / A0 | 42–119 cm | Standard and large giclée editions |\n`;
md += `| Elephant folio | ≥ ~91 cm+ | Premium large-format prints, loose-plate folio |\n\n`;
md += `### Dataset snapshot\n\n`;
md += `| Metric | Count |\n| --- | --- |\n`;
md += `| Total records | ${stats.total} |\n`;
md += `| Tier 1 — unrestricted | ${byTier.free ?? 0} |\n`;
md += `| Tier 2 — attribution | ${byTier.attribution ?? 0} |\n`;
md += `| Tier 3 — non-commercial | ${byTier.noncommercial ?? 0} |\n`;
md += `| Tier 4 — unverified | ${byTier.restricted ?? 0} |\n`;
md += `| ≥ 3,000 px wide (print-ready) | ${stats.widthAtLeast[3000]} |\n`;
md += `| ≥ 4,000 px wide (large-format) | ${stats.widthAtLeast[4000]} |\n`;
md += `| ≥ 6,000 px wide (elephant folio) | ${stats.widthAtLeast[6000]} |\n`;
md += `| Tier 1 AND ≥ 3,000 px | ${stats.freeAndWidthAtLeast[3000]} |\n`;
md += `| Institution identified | ${stats.institutionsKnown} (unknown: ${stats.institutionsUnknown}) |\n\n`;
md += `**By category:** ${Object.entries(byCategory)
  .map(([k, v]) => `${CATEGORY_LABELS[k] ?? k} ${v}`)
  .join(" · ")}\n\n`;
md += `**By source:** ${Object.entries(bySource)
  .map(([k, v]) => `${PLATFORM_LABELS[k] ?? k} ${v}`)
  .join(" · ")}\n\n`;
md += `**By print class:** ${PRINT_CLASS_ORDER.filter((k) => byPrintClass[k]).map((k) => `${PRINT_CLASS_LABELS[k]} ${byPrintClass[k]}`).join(" · ")}\n\n`;
md += `**Top institutions:** ${topInstitutions.map(([k, v]) => `${k === "unknown" ? "Unknown" : trunc(k, 40)} (${v})`).join(" · ")}\n\n`;
md += `---\n\n`;

md += `## Quick index — 30 largest scans in the dataset\n\n`;
md += tableHeader(true) + "\n";
[...images]
  .sort((a, b) => b.megapixels - a.megapixels)
  .slice(0, 30)
  .forEach((r, idx) => (md += row(r, idx + 1, { withTier: true }) + "\n"));
md += `\n---\n\n`;

let emitted = 0;
for (const tier of TIER_ORDER) {
  const records = images
    .filter((r) => r.licenseTier === tier)
    .sort((a, b) => b.width - a.width || b.megapixels - a.megapixels);
  md += `## ${TIER_HEADINGS[tier]} — ${records.length} record${records.length === 1 ? "" : "s"}\n\n`;
  md += `${TIER_INTRO[tier]}\n\n`;
  if (records.length === 0) {
    md += `*No records in this tier — nothing gathered from the three open sources carries this status.*\n\n`;
  } else {
    md += tableHeader() + "\n";
    records.forEach((r, i) => (md += row(r, i + 1) + "\n"));
    md += "\n";
  }
  emitted += records.length;
  md += `---\n\n`;
}

md += `## Notes & caveats\n\n`;
md += `- Long work titles are truncated for readability; full titles, media, credit lines and direct image URLs live in \`data/john-martin-images.json\`, the dashboard, and its CSV export.\n`;
md += `- Licence data was machine-read at gather time (${gathered}). **Re-verify on the source page before any commercial print run.**\n`;
md += `- Cross-source duplicates are intentional: different scans and licences of the same work are kept side by side for sourcing comparison.\n`;
md += `- Institution "—" means the source metadata did not name a holding institution; many of these are Wikimedia Commons uploads without structured museum data.\n`;
md += `- Known absences (not yet ingested): Yale Center for British Art's own open-access portal, Louvre / St. Louis / MFA Boston museum-site scans not mirrored on Commons, Tate high-resolution files (paid Tate Images licensing). See \`03-image-database.md → Acquisition roadmap\`.\n`;

if (emitted !== images.length) {
  throw new Error(`Row count mismatch: emitted ${emitted}, dataset has ${images.length}`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, md, "utf8");

console.log(`✓ wrote ${path.relative(root, outPath)} — ${emitted}/${images.length} records emitted`);
console.log(JSON.stringify(stats, null, 2));
