"use client"

import Image from "next/image";
import { motion } from "framer-motion";
import {
  CATEGORY_LABELS,
  previewSrc,
  printSizeLabel,
  SOURCE_LABELS,
  TIER_META,
  type ArtworkImage,
} from "@/lib/archive-meta";
import { LicenseBadge } from "./license-badge";
import { cn } from "@/lib/utils";

export function ImageCard({
  item,
  index,
  onOpen,
}: {
  item: ArtworkImage;
  index: number;
  onOpen: (item: ArtworkImage) => void;
}) {
  const tier = TIER_META[item.licenseTier];
  const showPrint = item.printClass !== "Small" && item.printClass !== "Unknown";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.025, 0.45), ease: "easeOut" }}
      onClick={() => onOpen(item)}
      aria-label={`Open details for ${item.workTitle}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border bg-card text-left transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        tier?.border
      )}
    >
      <div className="relative h-44 shrink-0 overflow-hidden bg-muted">
        <Image
          src={previewSrc(item)}
          alt={item.workTitle}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, (max-width: 1280px) 31vw, 23vw"
          referrerPolicy="no-referrer"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ boxShadow: "inset 0 0 0 1px rgba(245, 158, 11, 0.35)" }}
          aria-hidden
        />
        <div className="absolute right-2 top-2">
          <LicenseBadge tier={item.licenseTier} name={item.licenseName} />
        </div>
        <div className="absolute bottom-2 left-2 rounded bg-black/55 px-1.5 py-0.5 font-mono text-[10.5px] tracking-tight text-white/90 backdrop-blur-sm">
          {item.width.toLocaleString()}×{item.height.toLocaleString()}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="font-display line-clamp-2 text-[15px] font-semibold leading-snug">
          {item.workTitle}
        </h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {item.year ? `${item.year} · ` : ""}
          {item.institution || SOURCE_LABELS[item.sourcePlatform] || item.sourcePlatform}
        </p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1.5">
          <span className="rounded-full border px-2 py-0.5 text-[10.5px] font-medium leading-none text-muted-foreground">
            {CATEGORY_LABELS[item.category] || item.category}
          </span>
          {showPrint && (
            <span className="rounded-full border border-amber-600/40 bg-amber-500/10 px-2 py-0.5 text-[10.5px] font-medium leading-none text-amber-700 dark:text-amber-400">
              {printSizeLabel(item.printClass)}
            </span>
          )}
          <span className="rounded-full border px-2 py-0.5 text-[10.5px] font-medium leading-none text-muted-foreground">
            {item.megapixels} MP
          </span>
        </div>
      </div>
    </motion.button>
  );
}
