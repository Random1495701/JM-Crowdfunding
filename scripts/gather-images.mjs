/**
 * John Martin Archive — Image Gathering Script
 *
 * Collects high-resolution images of works by John Martin (1789–1854) from:
 *   1. Wikimedia Commons — recursive walk of "Category:John Martin"
 *      (paintings, prints, drawings, Google Art Project, works after, Milton book)
 *   2. The Metropolitan Museum of Art — Open Access API (CC0)
 *   3. Cleveland Museum of Art — Open Access API (CC0, only >=2000px kept)
 *
 * Every image is normalized into a common record with:
 *   - resolution + computed print-size capability (@300dpi and @150dpi)
 *   - license tier classified by "freedom of use":
 *       free | attribution | noncommercial | restricted
 *
 * Output: data/john-martin-images.json
 * Run:    bun scripts/gather-images.mjs
 */

import fs from "node:fs";
import path from "node:path";

const OUT_FILE = path.resolve("data/john-martin-images.json");
fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });

const UA =
  "JohnMartinArchive/1.0 (museum open-access research; contact: research@nerses.xyz)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJSON(url, retries = 3, backoff = 8000) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const text = await res.text();
      if (text.trimStart().startsWith("<"))
        throw new Error("HTML response (likely rate limit)");
      return JSON.parse(text);
    } catch (e) {
      console.log(`   ↻ retry ${i + 1}/${retries} — ${e.message} — ${url.slice(0, 90)}`);
      await sleep(backoff * (i + 1));
    }
  }
  return null;
}

/* ---------------------------------------------------------------- helpers */

const stripHtml = (s) =>
  String(s || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(d))
    .replace(/\s+/g, " ")
    .trim();

function classifyLicense(rawName, restrictions) {
  const raw = String(rawName || "").trim();
  const s = raw.toLowerCase();
  if (
    restrictions &&
    /trademark|insignia|official|logo|artifact/i.test(String(restrictions))
  )
    return { tier: "restricted", name: raw || "Unverified", note: "extra restrictions" };
  if (!s || s === "unknown" || s === "???" || s === "n/a")
    return { tier: "restricted", name: "Unverified" };
  if (
    /\bcc0\b|public domain|\bpd\b|pd-old|\bpdm\b|pd-us|no restrictions|copyrights released|out of copyright/.test(
      s
    )
  )
    return { tier: "free", name: raw };
  if (/by-nc|non[- ]?commercial|\bnc\b/.test(s))
    return { tier: "noncommercial", name: raw };
  if (/by-sa|share[- ]?alike/.test(s))
    return { tier: "attribution", name: raw };
  if (/cc ?by|attribution/.test(s))
    return { tier: "attribution", name: raw };
  if (/gfdl|gnu|fair use|logo/.test(s)) return { tier: "restricted", name: raw };
  return { tier: "restricted", name: raw };
}

const TITLE_OVERRIDES = {
  JMartin7thPlague1828: "The Seventh Plague of Egypt",
  "1840 Tríptico del Diluvio 00": "The Deluge — Flood Triptych, part I",
  "1840 Tríptico del Diluvio 01": "The Deluge — Flood Triptych, part II",
  "1840 Tríptico del Diluvio 02": "The Deluge — Flood Triptych, part III",
};

function cleanWorkTitle(fileTitle) {
  let t = String(fileTitle).replace(/\.(jpe?g|png|tif{1,2}|webp|gif)$/i, "");
  t = t.replace(/\s*[-–—]\s*Google Art Project( \(\d+\))?$/i, "");
  t = t.replace(/\s*[-–—]\s*B\d[\d.]*\s*[-–—]\s*Yale Center for British Art$/i, "");
  t = t.replace(/\s*[-–—]\s*(Yale Center for British Art|Cleveland Museum of Art)$/i, "");
  t = t.replace(/\s*[-–—]\s*MET DP\d+$/i, "");
  t = t.replace(/\s*[-–—]\s*Google Art Project$/i, "");
  t = t.replace(/^John Martin\s*[-–—]\s*/i, "");
  t = t.replace(/^John Martin\s+\(1789[-–—]1854\)\s*[-–—]\s*/i, "");
  t = t.replace(/^(attributed to|follower of|style of|school of)\s*[-–—]\s*/i, "");
  t = t.replace(/\s*[-–—]\s*John Martin( \(1789[-–—]1854\))?$/i, "");
  t = t.replace(/^(John Martin\s*)?\(1789[-–—]1854\)\s*/i, "");
  t = t.trim().replace(/^[-–—\s]+|[-–—\s]+$/g, "");
  if (TITLE_OVERRIDES[t]) return TITLE_OVERRIDES[t];
  return t || fileTitle;
}

const INSTITUTION_PATTERNS = [
  ["Yale Center for British Art", /yale center for british art|\bb\s?\d{4}\.\d+\b/i],
  ["The Metropolitan Museum of Art", /metropolitan museum|\bmet dp\d+/i],
  ["Statens Museum for Kunst", /statens museum|copenhagen|\bsmg\b/i],
  ["Cleveland Museum of Art", /cleveland museum/i],
  ["Victoria and Albert Museum", /victoria and albert|\bv&?a\b museum/i],
  ["Wellcome Collection", /wellcome/i],
  ["Musée du Louvre", /\blouvre\b/i],
  ["Tate", /\btate\b/i],
  ["British Museum", /british museum/i],
  ["Museum of Fine Arts, Boston", /museum of fine arts, boston|\bmfa boston/i],
  ["Museum of Fine Arts, Houston", /\bmfah\b|museum of fine arts, houston|emuseum\.mfah/i],
  ["Saint Louis Art Museum", /st\.? louis art museum|saint louis art museum|st\.? louis museum of fine arts/i],
  ["Toledo Museum of Art", /toledo museum/i],
  ["Scottish National Gallery", /scottish national gallery|national gallery of scotland/i],
  ["National Gallery of Art, Washington", /national gallery of art, washington|nga washington|\bnga\s?\d{4,}\b/i],
  ["Laing Art Gallery", /l[aa]ning art gall|laing art gallery|\blaing\b/i],
  ["Glasgow Museums", /glasgow museums|glasgow museum resource/i],
  ["Kirkcaldy Galleries", /kirkcaldy/i],
  ["Shipley Art Gallery", /shipley art gallery/i],
  ["Hatton Gallery", /hatton gallery/i],
  ["Scarborough Art Gallery", /scarborough/i],
  ["Birmingham Museums Trust", /birmingham museum/i],
  ["The Whitworth", /whitworth/i],
  ["Museum of New Zealand Te Papa Tongarewa", /te papa/i],
  ["J. Paul Getty Museum", /getty museum|j\. paul getty|getty center/i],
  ["Fine Arts Museums of San Francisco", /legion of honor|fine arts museums of san francisco/i],
  ["Royal Collection / Windsor", /windsor|royal collection/i],
  ["Newcastle (museums)", /newcastle/i],
  ["Manchester Art Gallery", /manchester art gallery/i],
  ["Sotheby's (auction record)", /sotheby/i],
  ["Art UK (see source page)", /art uk\b/i],
];

// Curated institutions for Google Art Project scans whose partner museum
// is known from art-historical sources but absent from file metadata.
const INSTITUTION_FIXES = {
  "John Martin - Macbeth - Google Art Project.jpg": "Scottish National Gallery",
  "John Martin - Destruction of Tyre - Google Art Project.jpg": "Toledo Museum of Art",
  "John Martin - Joshua Commanding the Sun to Stand Still - Google Art Project.jpg": "National Gallery of Art, Washington",
  "John Martin - Sadak in Search of the Waters of Oblivion - Google Art Project.jpg": "Saint Louis Art Museum",
  "John Martin - Belshazzar's Feast - Google Art Project.jpg": "Private collection",
};

function detectInstitution(text, fileTitle) {
  if (fileTitle && INSTITUTION_FIXES[fileTitle]) return INSTITUTION_FIXES[fileTitle];
  const hay = String(text || "").toLowerCase();
  for (const [name, re] of INSTITUTION_PATTERNS) if (re.test(hay)) return name;
  return null;
}

const MEDIUM_RE =
  /(oil on canvas|oil on panel|oil on paper|oil painting|mezzotint|etching|engraving|aquatint|stipple|woodcut|lithograph|watercolour|watercolor|gouache|graphite|pencil|pen and ink|ink on paper|sepia|chalk|charcoal|drypoint)/i;

function detectMedium(text) {
  const m = String(text || "").match(MEDIUM_RE);
  return m ? m[1] : null;
}

const YEAR_RE = /\b(1[78]\d\d)(?:\s*[-–—]\s*(?:1?\d{1,4}|\d{2,4}))?\b/;

function detectYear(...texts) {
  for (const t of texts) {
    const m = String(t || "").match(YEAR_RE);
    if (m) return m[1];
  }
  return null;
}

function detectAttributionNote(title) {
  const t = String(title || "");
  const m =
    t.match(/\((attributed to|follower of|style of|school of)\)/i) ||
    t.match(/\b(after John Martin)\b/i);
  return m ? m[0].replace(/[()]/g, "") : null;
}

function printClassFromMm(mm) {
  if (mm >= 1000) return "Elephant";
  if (mm >= 841) return "A0";
  if (mm >= 594) return "A1";
  if (mm >= 420) return "A2";
  if (mm >= 297) return "A3";
  if (mm >= 210) return "A4";
  return "Small";
}

function buildRecord(input) {
  const width = input.width || 0;
  const height = input.height || 0;
  const longEdge = Math.max(width, height) || 0;
  const print300Mm = Math.round((longEdge / 300) * 25.4);
  const print150Mm = Math.round((longEdge / 150) * 25.4);
  return {
    fileTitle: input.fileTitle,
    workTitle: input.workTitle || cleanWorkTitle(input.fileTitle),
    artist: input.artist || "John Martin",
    attributionNote: input.attributionNote || detectAttributionNote(input.fileTitle),
    year: input.year || null,
    category: input.category || "other",
    medium: input.medium || null,
    institution: input.institution || null,
    sourcePlatform: input.sourcePlatform,
    sourceUrl: input.sourceUrl,
    imageUrl: input.imageUrl,
    thumbUrl: input.thumbUrl || null,
    width,
    height,
    megapixels: width && height ? Math.round(((width * height) / 1e6) * 10) / 10 : 0,
    print300Mm,
    print150Mm,
    printClass: longEdge ? printClassFromMm(print300Mm) : "Unknown",
    licenseTier: input.licenseTier,
    licenseName: input.licenseName,
    licenseUrl: input.licenseUrl || null,
    creditLine: input.creditLine || null,
    notes: input.notes || null,
  };
}

/* -------------------------------------------------------- 1. Commons walk */

function resolveCategory(cats) {
  const has = (s) => cats.some((c) => c.includes(s));
  if (cats.some((c) => /^Category:Works after John Martin/.test(c))) return "after";
  if (has("The poetical works of John Milton")) return "book-illustration";
  if (has("Paintings by John Martin")) return "painting";
  if (has("Prints by John Martin")) return "print";
  if (has("Drawings by John Martin")) return "drawing";
  if (has("Google Art Project")) return "painting";
  if (has("Watercolour paintings by John Martin")) return "drawing";
  if (has("illustrations of Paradise Lost")) return "print";
  if (has("Paintings of Bible scenes by John Martin")) return "painting";
  if (
    has("Arcadian Landscape by John Martin") ||
    has("Le Pandemonium") ||
    has("Sadak in Search of the Waters of Oblivion") ||
    has("The Bard by John Martin")
  )
    return "painting";
  return "other";
}

// Files that are not by our John Martin (1789–1854) at all
const EXCLUDE_RE = /F\. Shaw Brothers Tannery/i;

// Items about John Martin rather than artworks by him (portraits, deathbed)
const RELATED_RE =
  /^John Martin by |on his Death-Bed|Portrait of John Martin|John Martin by Henry Warren/i;

function refineCategoryByTitle(category, fileTitle) {
  const t = String(fileTitle || "");
  if (RELATED_RE.test(t)) return "related";
  if (category === "other") {
    if (/canaan|\bmap\b|tribes/i.test(t)) return "book-illustration";
    if (/mezzotint|engraving|etching|plate|frontispiece|illustrat/i.test(t))
      return "print";
    if (/watercolour|watercolor|pencil|drawing|study/i.test(t)) return "drawing";
    if (/oil|pandemonium|nineveh|celestial|deluge|judgement|judgment|babel|sadak|macbeth|pharaoh|destruction|egypt|plague/i.test(t))
      return "painting";
  }
  return category;
}

async function gatherCommons() {
  console.log("\n━━━ 1/3 Wikimedia Commons — walking Category:John Martin");
  const fileMap = new Map(); // pageTitle -> record fields + cats[]
  const visited = new Set();
  const queue = [{ title: "Category:John Martin", depth: 0 }];

  while (queue.length) {
    const { title, depth } = queue.shift();
    if (visited.has(title)) continue;
    visited.add(title);
    console.log(`  ↳ ${title} (depth ${depth})`);

    // files in this category (single request with generator)
    const filesUrl =
      "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=categorymembers" +
      `&gcmtitle=${encodeURIComponent(title)}&gcmtype=file&gcmlimit=500` +
      "&prop=imageinfo&iiprop=size%7Curl%7Cmime%7Cextmetadata&iiurlwidth=800";
    const j = await getJSON(filesUrl);
    if (j?.query?.pages) {
      for (const page of Object.values(j.query.pages)) {
        const ii = page.imageinfo?.[0];
        if (!ii) continue;
        const em = ii.extmetadata || {};
        const fileTitle = String(page.title).replace(/^File:/, "");
        if (!fileMap.has(fileTitle)) {
          const lic = classifyLicense(
            em.LicenseShortName?.value || em.UsageTerms?.value,
            em.Restrictions?.value
          );
          const desc = stripHtml(em.ImageDescription?.value).slice(0, 500);
          const artist = stripHtml(em.Artist?.value).slice(0, 120);
          const credit = stripHtml(em.Credit?.value).slice(0, 200);
          fileMap.set(fileTitle, {
            fileTitle,
            artist: /john martin/i.test(artist) ? "John Martin" : artist || "John Martin",
            year: detectYear(
              stripHtml(em.DateTimeOriginal?.value).slice(0, 60),
              fileTitle
            ),
            medium: detectMedium(desc + " " + fileTitle),
            institution: detectInstitution(
              fileTitle + " " + desc + " " + credit,
              fileTitle
            ),
            sourcePlatform: "wikimedia-commons",
            sourceUrl:
              "https://commons.wikimedia.org/wiki/File:" +
              encodeURIComponent(fileTitle),
            imageUrl: ii.url,
            thumbUrl: ii.thumburl || null,
            width: ii.width || 0,
            height: ii.height || 0,
            licenseTier: lic.tier,
            licenseName: lic.name,
            licenseUrl: em.LicenseUrl?.value || null,
            creditLine: credit || null,
            notes: desc || null,
            _cats: [title],
          });
        } else {
          fileMap.get(fileTitle)._cats.push(title);
        }
      }
    }
    await sleep(1600);

    // recurse into subcategories (max depth 2)
    if (depth < 2) {
      const subUrl =
        "https://commons.wikimedia.org/w/api.php?action=query&format=json&list=categorymembers" +
        `&cmtitle=${encodeURIComponent(title)}&cmtype=subcat&cmlimit=500`;
      const sj = await getJSON(subUrl);
      for (const m of sj?.query?.categorymembers || []) {
        if (!visited.has(m.title)) queue.push({ title: m.title, depth: depth + 1 });
      }
      await sleep(1600);
    }
  }

  const records = [];
  for (const f of fileMap.values()) {
    if (EXCLUDE_RE.test(f.fileTitle)) {
      console.log(`  ⊘ excluded (different artist): ${f.fileTitle.slice(0, 60)}`);
      continue;
    }
    const cats = f._cats;
    delete f._cats;
    let category = resolveCategory(cats);
    category = refineCategoryByTitle(category, f.fileTitle);
    records.push(buildRecord({ ...f, category }));
  }
  console.log(`  ✓ Commons: ${records.length} unique files from ${visited.size} categories`);
  return records;
}

/* ------------------------------------------------------------- 2. The Met */

function metCategory(o) {
  const cls = `${o.classification || ""} ${o.medium || ""}`;
  if (/mezzotint|etching|engraving|aquatint|stipple|lithograph|woodcut|print/i.test(cls))
    return "print";
  if (
    /watercolor|watercolour|pencil|graphite|ink|gouache|chalk|charcoal|drawing/i.test(cls)
  )
    return "drawing";
  if (/book/i.test(o.classification || "")) return "book-illustration";
  if (/painting/i.test(cls)) return "painting";
  return "other";
}

async function gatherMet() {
  console.log("\n━━━ 2/3 The Metropolitan Museum of Art — Open Access API");
  const search = await getJSON(
    "https://collectionapi.metmuseum.org/public/collection/v1/search?artistOrCulture=true&q=" +
      encodeURIComponent("John Martin")
  );
  const ids = search?.objectIDs || [];
  console.log(`  ↳ search returned ${ids.length} candidate objects`);
  const records = [];
  for (const id of ids) {
    const o = await getJSON(
      `https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`
    );
    if (!o || o.message) continue;
    const artist = o.artistDisplayName || "";
    if (!/^John Martin\b/i.test(artist)) continue; // excludes Maison Margiela etc.
    // Identify OUR John Martin (1789-1854): Wikidata Q937096 is authoritative;
    // fall back to object date (he died 1854; the Met's other "John Martin"
    // is an American active in the 1880s).
    const wikidata = String(o.artistWikidata_URL || "");
    let ourMartin = wikidata.includes("Q937096");
    if (!ourMartin) {
      const y = String(o.objectDate || "").match(/\b(1\d{3}|20\d{2})\b/);
      if (y && parseInt(y[1], 10) <= 1860) ourMartin = true;
    }
    if (!ourMartin) continue;
    if (!o.primaryImage) continue;
    const lic =
      o.isPublicDomain === true
        ? { tier: "free", name: "Public Domain (CC0) — Met Open Access" }
        : { tier: "restricted", name: "Met — not Open Access" };
    records.push(
      Object.assign(
        buildRecord({
          fileTitle: o.title || `Met ${o.objectID}`,
          workTitle: o.title,
          artist: "John Martin",
          year: detectYear(o.objectDate),
          category: metCategory(o),
          medium: o.medium || null,
          institution: "The Metropolitan Museum of Art",
          sourcePlatform: "met",
          sourceUrl: o.objectURL || `https://www.metmuseum.org/art/collection/search/${o.objectID}`,
          imageUrl: o.primaryImage,
          thumbUrl: o.primaryImageSmall || o.primaryImage,
          width: 0,
          height: 0,
          licenseTier: lic.tier,
          licenseName: lic.name,
          licenseUrl: "https://www.metmuseum.org/policies/open-access",
          creditLine: o.creditLine || null,
          notes: null,
        }),
        { _needsDims: true }
      )
    );
    await sleep(300);
  }
  console.log(`  ✓ Met: ${records.length} John Martin objects with images`);
  return records;
}

/* --------------------------------------------------------- 3. Cleveland */

async function gatherCleveland() {
  console.log("\n━━━ 3/3 Cleveland Museum of Art — Open Access API");
  const j = await getJSON(
    "https://openaccess-api.clevelandart.org/api/artworks/?artists=" +
      encodeURIComponent("John Martin") +
      "&has_image=1&cc0=1&limit=100"
  );
  const items = j?.data || [];
  console.log(`  ↳ ${items.length} candidate artworks`);
  const records = [];
  for (const it of items) {
    const creator = (it.creators || [])
      .map((c) => `${c.name || ""} ${c.description || ""}`)
      .join(" ");
    if (!/john martin/i.test(creator)) continue;
    if (!/1789/.test(creator)) continue; // our John Martin only
    const imgs = it.images || {};
    const candidates = [imgs.print, imgs.full, imgs.web].filter(Boolean);
    if (!candidates.length) continue;
    const best = candidates.reduce((a, b) =>
      (b.width || 0) * (b.height || 0) > (a.width || 0) * (a.height || 0) ? b : a
    );
    const w = Number(best.width) || 0;
    const h = Number(best.height) || 0;
    if (w < 2000) continue; // keep only genuinely high-res from this source
    records.push(
      buildRecord({
        fileTitle: it.title || it.accession_number || "Cleveland artwork",
        workTitle: it.title,
        artist: "John Martin",
        year: detectYear(it.creation_date),
        category: /watercolor|pencil|graphite|ink|chalk|charcoal/i.test(it.technique || "")
          ? "drawing"
          : /mezzotint|etching|engraving|print/i.test(it.technique || "")
          ? "print"
          : "drawing",
        medium: it.technique || null,
        institution: "Cleveland Museum of Art",
        sourcePlatform: "cleveland",
        sourceUrl: it.url || "https://www.clevelandart.org/",
        imageUrl: best.url,
        thumbUrl: (imgs.web && imgs.web.url) || best.url,
        width: w,
        height: h,
        licenseTier: "free",
        licenseName: "CC0 — Cleveland Museum of Art Open Access",
        licenseUrl: "https://www.clevelandart.org/policies/open-access",
        creditLine: `Cleveland Museum of Art, ${it.accession_number || ""}`.trim(),
        notes: null,
      })
    );
  }
  console.log(`  ✓ Cleveland: ${records.length} high-res images (≥2000px)`);
  return records;
}

/* ------------------------------------------- verify dimensions via sharp */

async function verifyDimensions(records) {
  const need = records.filter((r) => r._needsDims && r.imageUrl);
  console.log(`\n━━━ Verifying pixel dimensions for ${need.length} Met images via sharp`);
  const { default: sharp } = await import("sharp");
  let ok = 0;
  for (const r of need) {
    try {
      const res = await fetch(r.imageUrl, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      const meta = await sharp(buf).metadata();
      if (meta.width && meta.height) {
        r.width = meta.width;
        r.height = meta.height;
        r.megapixels =
          Math.round(((meta.width * meta.height) / 1e6) * 10) / 10;
        const longEdge = Math.max(meta.width, meta.height);
        r.print300Mm = Math.round((longEdge / 300) * 25.4);
        r.print150Mm = Math.round((longEdge / 150) * 25.4);
        r.printClass = printClassFromMm(r.print300Mm);
        ok++;
      }
      await sleep(400);
    } catch (e) {
      console.log(`   ✗ dims failed: ${r.fileTitle.slice(0, 60)} — ${e.message}`);
    }
  }
  console.log(`  ✓ dimensions verified for ${ok}/${need.length}`);
  for (const r of records) delete r._needsDims;
}

/* ------------------------------------------------------------------- main */

async function main() {
  console.log("JOHN MARTIN ARCHIVE — gathering open-access images\n");

  const commonsRecs = await gatherCommons().catch((e) => {
    console.error("Commons failed:", e);
    return [];
  });
  const metRecs = await gatherMet().catch((e) => {
    console.error("Met failed:", e);
    return [];
  });
  const cleRecs = await gatherCleveland().catch((e) => {
    console.error("Cleveland failed:", e);
    return [];
  });

  const all = [...commonsRecs, ...metRecs, ...cleRecs];

  // dedupe safety net
  const seen = new Set();
  const deduped = all.filter((r) => {
    const key = `${r.sourcePlatform}::${r.fileTitle}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  await verifyDimensions(deduped).catch((e) => console.error("dims:", e));

  // stats
  const byTier = {},
    byCat = {},
    bySrc = {};
  for (const r of deduped) {
    byTier[r.licenseTier] = (byTier[r.licenseTier] || 0) + 1;
    byCat[r.category] = (byCat[r.category] || 0) + 1;
    bySrc[r.sourcePlatform] = (bySrc[r.sourcePlatform] || 0) + 1;
  }
  const highRes = deduped.filter((r) => r.width >= 3000).length;
  const unverified = deduped.filter((r) => r.licenseTier === "restricted").length;

  console.log("\n━━━━━━━━━ SUMMARY ━━━━━━━━━");
  console.log("Total images:        ", deduped.length);
  console.log("High-res (≥3000px):  ", highRes);
  console.log("By license tier:     ", JSON.stringify(byTier));
  console.log("By category:         ", JSON.stringify(byCat));
  console.log("By source:           ", JSON.stringify(bySrc));
  console.log("Unverified licenses: ", unverified);
  if (unverified)
    console.log(
      "  ⚠ unverified:",
      deduped
        .filter((r) => r.licenseTier === "restricted")
        .slice(0, 10)
        .map((r) => r.fileTitle.slice(0, 50))
    );

  fs.writeFileSync(
    OUT_FILE,
    JSON.stringify(
      { gatheredAt: new Date().toISOString(), count: deduped.length, images: deduped },
      null,
      2
    )
  );
  console.log(`\n✓ written ${OUT_FILE} (${deduped.length} records)`);
}

main();
