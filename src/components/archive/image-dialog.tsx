"use client"

import Image from "next/image";
import { ExternalLink, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm leading-relaxed">{children}</dd>
    </div>
  );
}

export function ImageDialog({
  item,
  onOpenChange,
}: {
  item: ArtworkImage | null;
  onOpenChange: (open: boolean) => void;
}) {
  if (!item) return null;
  const tier = TIER_META[item.licenseTier];

  return (
    <Dialog open={!!item} onOpenChange={onOpenChange}>
      <DialogContent className="scroll-slim max-h-[92vh] w-[min(1100px,94vw)] max-w-none overflow-y-auto p-0 sm:p-0">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]">
          {/* Image column */}
          <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden bg-black lg:min-h-[560px]">
            <Image
              src={previewSrc(item)}
              alt={item.workTitle}
              fill
              priority
              sizes="(max-width: 1024px) 94vw, 640px"
              referrerPolicy="no-referrer"
              className="object-contain"
            />
          </div>

          {/* Metadata column */}
          <div className="flex flex-col gap-4 p-5 sm:p-6">
            <DialogHeader className="space-y-2 text-left">
              <div className="flex flex-wrap items-center gap-2">
                <LicenseBadge tier={item.licenseTier} name={item.licenseName} />
                <span className="rounded-full border px-2 py-0.5 text-[10.5px] font-medium leading-none text-muted-foreground">
                  {CATEGORY_LABELS[item.category] || item.category}
                </span>
              </div>
              <DialogTitle className="font-display text-xl font-semibold leading-tight sm:text-2xl">
                {item.workTitle}
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
                {item.artist}
                {item.attributionNote ? ` — ${item.attributionNote}` : ""}
                {item.year ? ` · ${item.year}` : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="scroll-slim max-h-72 overflow-y-auto pr-1 lg:max-h-80">
              <dl className="divide-y divide-border/60">
                <MetaRow label="Institution">
                  {item.institution || "Unknown — see source page"}
                </MetaRow>
                {item.medium && <MetaRow label="Medium">{item.medium}</MetaRow>}
                <MetaRow label="Dimensions">
                  <span className="font-mono text-[13px]">
                    {item.width.toLocaleString()} × {item.height.toLocaleString()} px
                  </span>
                  <span className="ml-2 text-muted-foreground">
                    ({item.megapixels} MP)
                  </span>
                </MetaRow>
                <MetaRow label="Print size">
                  <span className="font-mono text-[13px]">
                    {item.print300Mm.toLocaleString()} mm
                  </span>
                  <span className="text-muted-foreground"> @300 dpi — </span>
                  {printSizeLabel(item.printClass)}
                  <span className="text-muted-foreground">
                    {" "}· {item.print150Mm.toLocaleString()} mm @150 dpi
                  </span>
                </MetaRow>
                <MetaRow label="Licence">
                  <div className="flex flex-col gap-1">
                    <span>{item.licenseName}</span>
                    {item.licenseUrl && (
                      <a
                        href={item.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-amber-700 underline decoration-amber-600/40 underline-offset-2 hover:decoration-amber-600 dark:text-amber-400"
                      >
                        Read the licence terms ↗
                      </a>
                    )}
                  </div>
                </MetaRow>
                <MetaRow label="Source">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-xs text-amber-700 underline decoration-amber-600/40 underline-offset-2 hover:decoration-amber-600 dark:text-amber-400"
                  >
                    {SOURCE_LABELS[item.sourcePlatform] || item.sourcePlatform}
                  </a>
                </MetaRow>
                {item.creditLine && (
                  <MetaRow label="Credit line">
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      {item.creditLine.slice(0, 260)}
                      {item.creditLine.length > 260 ? "…" : ""}
                    </span>
                  </MetaRow>
                )}
                <MetaRow label="File">
                  <span className="break-all font-mono text-[11px] text-muted-foreground">
                    {item.fileTitle}
                  </span>
                </MetaRow>
                {item.notes && (
                  <MetaRow label="Notes">
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      {item.notes.slice(0, 400)}
                      {item.notes.length > 400 ? "…" : ""}
                    </span>
                  </MetaRow>
                )}
              </dl>
            </div>

            {/* Usage guidance */}
            <div
              className={cn(
                "rounded-lg border bg-card p-3.5 text-xs leading-relaxed",
                tier?.badge
              )}
            >
              <p className={cn("mb-1 font-semibold uppercase tracking-wider", tier?.heading)}>
                {tier?.label}
              </p>
              <p className="text-foreground/85">{tier?.guidance}</p>
            </div>

            <Separator />

            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="default">
                <a href={item.imageUrl} target="_blank" rel="noopener noreferrer">
                  <Maximize2 className="mr-1.5 h-3.5 w-3.5" />
                  Open full-resolution image
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                  View source page
                </a>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
