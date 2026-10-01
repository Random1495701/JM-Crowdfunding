"use client"

import { TIER_META, type LicenseTier } from "@/lib/archive-meta";
import { cn } from "@/lib/utils";

export function LicenseBadge({
  tier,
  name,
  className,
}: {
  tier: LicenseTier;
  name?: string;
  className?: string;
}) {
  const meta = TIER_META[tier];
  if (!meta) return null;
  return (
    <span
      title={name || meta.label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none",
        meta.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} aria-hidden />
      {meta.short}
    </span>
  );
}
