/**
 * The John Martin Archive — shared types & presentation metadata.
 *
 * The core taxonomy: every image is classified by FREEDOM OF USE:
 *
 *   free          Public Domain / CC0 — use for anything, no conditions
 *   attribution   CC BY / CC BY-SA — commercial use allowed with credit
 *   noncommercial CC BY-NC — reference only, not for products for sale
 *   restricted    Unverified / special terms — verify manually before use
 */

export type LicenseTier = "free" | "attribution" | "noncommercial" | "restricted";

export const TIER_ORDER: LicenseTier[] = [
  "free",
  "attribution",
  "noncommercial",
  "restricted",
];

export interface TierMeta {
  label: string;
  short: string;
  summary: string;
  guidance: string;
  dot: string;
  badge: string;
  border: string;
  heading: string;
}

export const TIER_META: Record<LicenseTier, TierMeta> = {
  free: {
    label: "Unrestricted — Public Domain / CC0",
    short: "Free use",
    summary: "Any purpose, including commercial products. No permission needed.",
    guidance:
      "Use freely for any product — commercial or personal. No permission or attribution is legally required. Crediting the source museum is professional courtesy; every record carries a ready-made credit line.",
    dot: "bg-emerald-500",
    badge:
      "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    border: "hover:border-emerald-500/40",
    heading: "text-emerald-700 dark:text-emerald-400",
  },
  attribution: {
    label: "Attribution required — CC BY / CC BY-SA",
    short: "Attribution",
    summary: "Commercial use allowed if you credit the licensor.",
    guidance:
      "Commercial use is permitted if you credit the licensor. ShareAlike (CC BY-SA) variants additionally require derivatives to carry the same licence. A credits page in your product satisfies this — copy the credit line from the record.",
    dot: "bg-amber-500",
    badge:
      "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    border: "hover:border-amber-500/40",
    heading: "text-amber-700 dark:text-amber-400",
  },
  noncommercial: {
    label: "Non-commercial only — CC BY-NC",
    short: "Non-commercial",
    summary: "Free for non-commercial use only — not for products for sale.",
    guidance:
      "These images cannot be used in products for sale without separate licensing from the rights holder. They are kept in the archive for reference and comparison only.",
    dot: "bg-orange-500",
    badge:
      "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    border: "hover:border-orange-500/40",
    heading: "text-orange-600 dark:text-orange-400",
  },
  restricted: {
    label: "Unverified — verify before use",
    short: "Verify",
    summary: "No machine-readable open licence could be verified.",
    guidance:
      "The licence could not be machine-verified from the source. Confirm the terms on the source page manually before any use.",
    dot: "bg-red-500",
    badge: "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
    border: "hover:border-red-500/40",
    heading: "text-red-600 dark:text-red-400",
  },
};

export const CATEGORY_LABELS: Record<string, string> = {
  painting: "Paintings",
  print: "Prints & Mezzotints",
  drawing: "Drawings & Watercolours",
  "book-illustration": "Book Illustrations",
  after: "After / by followers",
  related: "Portraits & Ephemera",
  other: "Uncategorised",
};

export const CATEGORY_ORDER = [
  "painting",
  "print",
  "drawing",
  "book-illustration",
  "after",
  "related",
  "other",
];

export const SOURCE_LABELS: Record<string, string> = {
  "wikimedia-commons": "Wikimedia Commons",
  met: "The Met — Open Access (CC0)",
  cleveland: "Cleveland Museum of Art (CC0)",
};

export const SOURCE_ORDER = ["wikimedia-commons", "met", "cleveland"];

export const MINPX_OPTIONS = [
  { value: "0", label: "Any resolution" },
  { value: "2000", label: "≥ 2,000 px wide" },
  { value: "3000", label: "≥ 3,000 px — print-ready" },
  { value: "4000", label: "≥ 4,000 px — large-format" },
  { value: "6000", label: "≥ 6,000 px — elephant folio" },
];

/* ---------------------------------------------------------------- types */

export interface ArtworkImage {
  id: number;
  fileTitle: string;
  workTitle: string;
  artist: string;
  attributionNote: string | null;
  year: string | null;
  category: string;
  medium: string | null;
  institution: string | null;
  sourcePlatform: string;
  sourceUrl: string;
  imageUrl: string;
  thumbUrl: string | null;
  width: number;
  height: number;
  megapixels: number;
  print300Mm: number;
  print150Mm: number;
  printClass: string;
  licenseTier: LicenseTier;
  licenseName: string;
  licenseUrl: string | null;
  creditLine: string | null;
  notes: string | null;
}

export interface StatsResponse {
  total: number;
  highRes: number;
  freeHighRes: number;
  byTier: Record<string, number>;
  byCategory: Record<string, number>;
  bySource: Record<string, number>;
  institutions: Record<string, number>;
  topResolution: {
    workTitle: string;
    width: number;
    height: number;
    megapixels: number;
  } | null;
}

/* ---------------------------------------------------------------- utils */

/**
 * Wikimedia only serves a fixed ladder of thumbnail widths
 * (960 / 1280 / 1920 / 3840 px). We upgrade the 960 px preview gathered
 * from the API to 1280 px for crisp card & dialog rendering; the raw
 * original is always available via the record's "Open full-resolution" link.
 */
export function previewSrc(item: {
  thumbUrl: string | null;
  imageUrl: string;
}): string {
  const t = item.thumbUrl;
  if (t && t.includes("960px-")) return t.replace("960px-", "1280px-");
  return t || item.imageUrl;
}

export function printSizeLabel(printClass: string): string {
  switch (printClass) {
    case "Elephant":
      return "Elephant folio";
    case "A0":
    case "A1":
    case "A2":
    case "A3":
    case "A4":
      return `${printClass} @300dpi`;
    case "Small":
      return "Below A4";
    default:
      return "Unknown";
  }
}

export function imagesToCsv(items: ArtworkImage[]): string {
  const cols = [
    "workTitle",
    "year",
    "category",
    "medium",
    "institution",
    "sourcePlatform",
    "licenseTier",
    "licenseName",
    "width",
    "height",
    "megapixels",
    "print300Mm",
    "printClass",
    "sourceUrl",
    "imageUrl",
    "creditLine",
  ];
  const header = cols.join(",");
  const rows = items.map((r) =>
    cols
      .map((c) => {
        const v = r[c as keyof ArtworkImage];
        const s = v === null || v === undefined ? "" : String(v);
        return `"${s.replace(/"/g, '""')}"`;
      })
      .join(",")
  );
  return [header, ...rows].join("\n");
}
