import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [total, byTierRaw, byCategoryRaw, bySourceRaw, highRes, freeHighRes, institutions, topRes] =
      await Promise.all([
        db.artworkImage.count(),
        db.artworkImage.groupBy({ by: ["licenseTier"], _count: { _all: true } }),
        db.artworkImage.groupBy({ by: ["category"], _count: { _all: true } }),
        db.artworkImage.groupBy({ by: ["sourcePlatform"], _count: { _all: true } }),
        db.artworkImage.count({ where: { width: { gte: 3000 } } }),
        db.artworkImage.count({
          where: { width: { gte: 3000 }, licenseTier: "free" },
        }),
        db.artworkImage.groupBy({
          by: ["institution"],
          _count: { _all: true },
          where: { NOT: { institution: null } },
        }),
        db.artworkImage.findFirst({
          orderBy: { megapixels: "desc" },
          select: {
            workTitle: true,
            width: true,
            height: true,
            megapixels: true,
            thumbUrl: true,
          },
        }),
      ]);

    const toMap = (rows: { [k: string]: unknown }[], key: string) =>
      Object.fromEntries(rows.map((r) => [String(r[key]), (r._count as { _all: number })._all]));

    return NextResponse.json({
      total,
      highRes,
      freeHighRes,
      byTier: toMap(byTierRaw, "licenseTier"),
      byCategory: toMap(byCategoryRaw, "category"),
      bySource: toMap(bySourceRaw, "sourcePlatform"),
      institutions: toMap(
        institutions.filter((i) => i.institution),
        "institution"
      ),
      topResolution: topRes,
    });
  } catch (e) {
    console.error("GET /api/images/stats failed:", e);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
