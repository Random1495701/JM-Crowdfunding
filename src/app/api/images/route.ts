import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  "painting",
  "print",
  "drawing",
  "book-illustration",
  "after",
  "related",
  "other",
] as const;
const TIERS = ["free", "attribution", "noncommercial", "restricted"] as const;
const SOURCES = ["wikimedia-commons", "met", "cleveland"] as const;
const SORTS = ["resolution", "title", "year", "print"] as const;

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const category = sp.get("category") ?? "all";
    const tier = sp.get("tier") ?? "all";
    const source = sp.get("source") ?? "all";
    const minpx = parseInt(sp.get("minpx") ?? "0", 10) || 0;
    const q = (sp.get("q") ?? "").trim();
    const sort = SORTS.includes((sp.get("sort") ?? "") as (typeof SORTS)[number])
      ? (sp.get("sort") as string)
      : "resolution";
    const order = sp.get("order") === "asc" ? "asc" : "desc";
    const page = Math.max(1, parseInt(sp.get("page") ?? "1", 10) || 1);
    const limit = Math.min(120, Math.max(1, parseInt(sp.get("limit") ?? "36", 10) || 36));

    const where: Prisma.ArtworkImageWhereInput = {};
    if ((CATEGORIES as readonly string[]).includes(category)) where.category = category;
    if ((TIERS as readonly string[]).includes(tier)) where.licenseTier = tier;
    if ((SOURCES as readonly string[]).includes(source)) where.sourcePlatform = source;
    if (minpx > 0) where.width = { gte: minpx };
    if (q) {
      where.OR = [
        { workTitle: { contains: q } },
        { fileTitle: { contains: q } },
        { institution: { contains: q } },
        { medium: { contains: q } },
        { notes: { contains: q } },
      ];
    }

    const orderBy: Prisma.ArtworkImageOrderByWithRelationInput =
      sort === "title"
        ? { workTitle: order }
        : sort === "year"
        ? { year: order }
        : sort === "print"
        ? { print300Mm: order }
        : { megapixels: order };

    const [items, total] = await Promise.all([
      db.artworkImage.findMany({
        where,
        orderBy: [orderBy, { id: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.artworkImage.count({ where }),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (e) {
    console.error("GET /api/images failed:", e);
    return NextResponse.json({ error: "Failed to load images" }, { status: 500 });
  }
}
