/**
 * Seeds the ArtworkImage table from data/john-martin-images.json
 * (produced by scripts/gather-images.mjs).
 *
 * Run: bun scripts/seed.mjs
 */
import { PrismaClient } from "@prisma/client"
import fs from "node:fs"

const db = new PrismaClient()

async function main() {
  const raw = JSON.parse(fs.readFileSync("data/john-martin-images.json", "utf8"))
  const images = raw.images || []

  const wiped = await db.artworkImage.deleteMany({})
  console.log(`cleared ${wiped.count} existing rows`)

  const created = await db.artworkImage.createMany({ data: images })
  console.log(`seeded ${created.count} artwork images`)

  const byTier = {}
  for (const r of images) byTier[r.licenseTier] = (byTier[r.licenseTier] || 0) + 1
  console.log("by license tier:", JSON.stringify(byTier))
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
