"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  BadgeCheck,
  Download,
  Flame,
  Images,
  Moon,
  RotateCcw,
  Scan,
  Search,
  Sun,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageCard } from "@/components/archive/image-card";
import { ImageDialog } from "@/components/archive/image-dialog";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  imagesToCsv,
  MINPX_OPTIONS,
  previewSrc,
  SOURCE_LABELS,
  SOURCE_ORDER,
  StatsResponse,
  TIER_META,
  TIER_ORDER,
  type ArtworkImage,
  type LicenseTier,
} from "@/lib/archive-meta";
import { cn } from "@/lib/utils";

interface Filters {
  category: string;
  tier: string;
  source: string;
  minpx: string;
  q: string;
  sort: string;
  order: string;
}

const DEFAULT_FILTERS: Filters = {
  category: "all",
  tier: "all",
  source: "all",
  minpx: "0",
  q: "",
  sort: "resolution",
  order: "desc",
};

const PAGE_SIZE = 36;

export default function Home() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [debouncedQ, setDebouncedQ] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<ArtworkImage[]>([]);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<ArtworkImage | null>(null);
  const [exporting, setExporting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const firstLoadDone = useRef(false);

  useEffect(() => setMounted(true), []);

  /* debounce search + reset pagination */
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(filters.q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [filters.q]);

  /* stats (global, unaffected by filters) */
  useEffect(() => {
    fetch("/api/images/stats")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("stats"))))
      .then(setStats)
      .catch(() => console.error("stats failed"));
  }, []);

  const buildParams = useCallback(
    (p: number, lim: number) => {
      const sp = new URLSearchParams();
      if (filters.category !== "all") sp.set("category", filters.category);
      if (filters.tier !== "all") sp.set("tier", filters.tier);
      if (filters.source !== "all") sp.set("source", filters.source);
      if (filters.minpx !== "0") sp.set("minpx", filters.minpx);
      if (debouncedQ) sp.set("q", debouncedQ);
      sp.set("sort", filters.sort);
      sp.set("order", filters.order);
      sp.set("page", String(p));
      sp.set("limit", String(lim));
      return sp.toString();
    },
    [filters, debouncedQ]
  );

  /* data */
  useEffect(() => {
    const ctrl = new AbortController();
    if (page === 1) setLoading(true);
    else setLoadingMore(true);
    setError(false);

    fetch(`/api/images?${buildParams(page, PAGE_SIZE)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("list"))))
      .then((d: { items: ArtworkImage[]; total: number; pages: number }) => {
        setItems((prev) => (page === 1 ? d.items : [...prev, ...d.items]));
        setTotal(d.total);
        setPages(d.pages);
        firstLoadDone.current = true;
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(true);
      })
      .finally(() => {
        setLoading(false);
        setLoadingMore(false);
      });

    return () => ctrl.abort();
  }, [buildParams, page]);

  const setFilter = useCallback((patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedQ("");
    setPage(1);
  }, []);

  const hasActiveFilters = useMemo(
    () =>
      filters.category !== "all" ||
      filters.tier !== "all" ||
      filters.source !== "all" ||
      filters.minpx !== "0" ||
      filters.q !== "" ||
      filters.sort !== "resolution" ||
      filters.order !== "desc",
    [filters]
  );

  const exportCsv = async () => {
    setExporting(true);
    try {
      const all: ArtworkImage[] = [];
      let p = 1;
      let totalPages = 1;
      do {
        const res = await fetch(`/api/images?${buildParams(p, 120)}`);
        if (!res.ok) throw new Error("export fetch failed");
        const d = (await res.json()) as { items: ArtworkImage[]; pages: number };
        all.push(...d.items);
        totalPages = d.pages;
        p += 1;
      } while (p <= totalPages);
      const csv = imagesToCsv(all);
      const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `john-martin-archive-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({
        title: "Export complete",
        description: `${all.length} records written to CSV with current filters applied.`,
      });
    } catch {
      toast({
        title: "Export failed",
        description: "Could not build the CSV — please try again.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  const heroImage = stats?.topResolution?.thumbUrl
    ? previewSrc({
        thumbUrl: stats.topResolution.thumbUrl,
        imageUrl: stats.topResolution.thumbUrl,
      })
    : null;

  const statBlocks = [
    {
      icon: Images,
      value: stats ? stats.total.toLocaleString() : "—",
      label: "Images catalogued",
      sub: "across 3 open-access sources",
    },
    {
      icon: Scan,
      value: stats ? stats.highRes.toLocaleString() : "—",
      label: "Print-ready scans",
      sub: "≥ 3,000 px long edge",
    },
    {
      icon: BadgeCheck,
      value: stats ? (stats.byTier.free ?? 0).toLocaleString() : "—",
      label: "Free for commercial use",
      sub: "Public Domain / CC0",
    },
    {
      icon: Flame,
      value: stats ? stats.freeHighRes.toLocaleString() : "—",
      label: "Product-ready",
      sub: "free licence + print resolution",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* ---------------------------------------------------------- header */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-600/40 bg-amber-500/10">
              <Flame className="h-4.5 w-4.5 text-amber-600 dark:text-amber-500" aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="font-display truncate text-[15px] font-semibold leading-tight tracking-wide">
                The John Martin Archive
              </p>
              <p className="hidden text-[11px] uppercase tracking-[0.18em] text-muted-foreground sm:block">
                Sourcing · 1789–1854
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {stats && (
              <span className="hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs text-muted-foreground md:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                {stats.total.toLocaleString()} images · {stats.freeHighRes.toLocaleString()} product-ready
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle colour theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {mounted && theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden />
              ) : (
                <Moon className="h-4 w-4" aria-hidden />
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------ hero */}
      <section className="relative overflow-hidden border-b border-border/70">
        {heroImage && (
          <Image
            src={heroImage}
            alt=""
            aria-hidden
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover opacity-[0.16] dark:opacity-[0.22]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-amber-700 dark:text-amber-500">
            Open-access museum collections · Classified by freedom of use
          </p>
          <h1 className="font-display text-engraved mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Every high-resolution John Martin, <em className="italic">verified and licensed for print.</em>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            A living sourcing database for the monograph project — paintings, mezzotints,
            drawings and book illustrations by John Martin (1789–1854), gathered from
            Wikimedia Commons, The Met and the Cleveland Museum of Art. Each record
            carries its licence tier, provenance, and the largest print it can produce
            at 300&nbsp;dpi.
          </p>
        </div>
      </section>

      {/* ----------------------------------------------------------- stats */}
      <section aria-label="Archive statistics" className="border-b border-border/70 bg-muted/30">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden md:grid-cols-4">
          {statBlocks.map((s) => (
            <div key={s.label} className="flex flex-col gap-1 px-4 py-5 sm:px-6 lg:px-8">
              <s.icon className="mb-1 h-4 w-4 text-amber-700 dark:text-amber-500" aria-hidden />
              <p className="font-display text-2xl font-semibold leading-none sm:text-3xl">
                {s.value}
              </p>
              <p className="text-xs font-medium">{s.label}</p>
              <p className="text-[11px] text-muted-foreground">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------- licence tier legend */}
      <section aria-label="Freedom of use — the four licence tiers" className="border-b border-border/70">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-semibold sm:text-2xl">
              Freedom of use
            </h2>
            <p className="text-xs text-muted-foreground">
              Click a tier to filter the archive by it
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TIER_ORDER.map((tier) => {
              const meta = TIER_META[tier];
              const count = stats?.byTier[tier] ?? 0;
              const active = filters.tier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFilter({ tier: active ? "all" : tier })}
                  aria-pressed={active}
                  className={cn(
                    "group rounded-xl border bg-card p-4 text-left transition-all duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "ring-2 ring-ring"
                      : "hover:-translate-y-0.5 hover:shadow-md",
                    meta.border
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span className={cn("h-2 w-2 rounded-full", meta.dot)} aria-hidden />
                      <span className={cn("text-[13px] font-semibold", meta.heading)}>
                        {meta.short}
                      </span>
                    </span>
                    <span className="font-display text-xl font-semibold tabular-nums">
                      {count}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium leading-snug">{meta.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {count === 0 && tier === "noncommercial"
                      ? "None in this archive — NC sources (e.g. British Museum) were excluded by design. Shown so the tier stays legible."
                      : meta.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- toolbar */}
      <div className="sticky top-16 z-40 border-b border-border/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="scroll-slim mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          <div className="relative shrink-0">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              placeholder="Search title, museum, medium…"
              className="w-56 pl-8 lg:w-72"
              aria-label="Search the archive"
            />
          </div>

          <Select
            value={filters.category}
            onValueChange={(v) => setFilter({ category: v })}
          >
            <SelectTrigger className="w-[150px] shrink-0" aria-label="Filter by category">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORY_ORDER.map((c) => (
                <SelectItem key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.tier} onValueChange={(v) => setFilter({ tier: v })}>
            <SelectTrigger className="w-[130px] shrink-0" aria-label="Filter by licence tier">
              <SelectValue placeholder="Licence" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All licences</SelectItem>
              {TIER_ORDER.map((t) => (
                <SelectItem key={t} value={t}>
                  {TIER_META[t].short}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.source} onValueChange={(v) => setFilter({ source: v })}>
            <SelectTrigger className="w-[170px] shrink-0" aria-label="Filter by source">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sources</SelectItem>
              {SOURCE_ORDER.map((s) => (
                <SelectItem key={s} value={s}>
                  {SOURCE_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.minpx} onValueChange={(v) => setFilter({ minpx: v })}>
            <SelectTrigger className="w-[190px] shrink-0" aria-label="Filter by minimum resolution">
              <SelectValue placeholder="Resolution" />
            </SelectTrigger>
            <SelectContent>
              {MINPX_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.sort} onValueChange={(v) => setFilter({ sort: v })}>
            <SelectTrigger className="w-[150px] shrink-0" aria-label="Sort by">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="resolution">Resolution</SelectItem>
              <SelectItem value="print">Print size</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            className="shrink-0"
            aria-label={`Sort ${filters.order === "desc" ? "descending" : "ascending"}`}
            onClick={() =>
              setFilter({ order: filters.order === "desc" ? "asc" : "desc" })
            }
          >
            {filters.order === "desc" ? (
              <ArrowDownWideNarrow className="h-4 w-4" aria-hidden />
            ) : (
              <ArrowUpWideNarrow className="h-4 w-4" aria-hidden />
            )}
          </Button>

          <div className="ml-auto flex shrink-0 items-center gap-2 pl-2">
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                <span className="hidden sm:inline">Reset</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={exportCsv}
              disabled={exporting}
              className="gap-1.5"
            >
              <Download className={cn("h-3.5 w-3.5", exporting && "animate-pulse")} aria-hidden />
              <span className="hidden sm:inline">{exporting ? "Exporting…" : "Export CSV"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------ grid */}
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {loading && !firstLoadDone.current
                ? "Consulting the archive…"
                : `Showing ${items.length.toLocaleString()} of ${total.toLocaleString()} images`}
            </p>
            <p className="hidden text-xs text-muted-foreground sm:block">
              Sorted by{" "}
              {filters.sort === "resolution"
                ? "resolution"
                : filters.sort === "print"
                ? "print size"
                : filters.sort}
              {filters.order === "desc" ? " · highest first" : " · lowest first"}
            </p>
          </div>

          {error ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-red-500/30 bg-red-500/5 py-16 text-center">
              <p className="font-display text-lg font-semibold">
                The archive could not be reached
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                Something went wrong while loading the collection. Try again in a moment.
              </p>
              <Button variant="outline" size="sm" onClick={() => setPage(1)}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                Retry
              </Button>
            </div>
          ) : loading && items.length === 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-xl border">
                  <Skeleton className="h-44 rounded-none" />
                  <div className="space-y-2.5 p-3.5">
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-3 w-3/5" />
                    <Skeleton className="h-3 w-2/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
              <p className="font-display text-lg font-semibold">No images match</p>
              <p className="max-w-md text-sm text-muted-foreground">
                Try widening the resolution filter, choosing “All licences”, or clearing
                the search.
              </p>
              <Button variant="outline" size="sm" onClick={resetFilters} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                Reset filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((item, i) => (
                  <ImageCard key={item.id} item={item} index={i} onOpen={setSelected} />
                ))}
              </div>

              {page < pages && (
                <div className="mt-8 flex flex-col items-center gap-2">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={loadingMore}
                  >
                    {loadingMore ? "Loading…" : `Load more — ${(
                      total - items.length
                    ).toLocaleString()} remaining`}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Page {page} of {pages}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* ---------------------------------------------------------- footer */}
      <footer className="mt-auto border-t border-border/70 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="font-display text-sm font-semibold">
                The John Martin Archive · sourcing database
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Compiled from open-access collections — Wikimedia Commons (incl. Google
                Arts &amp; Culture scans, Yale Center for British Art, Wellcome, Louvre
                and museum uploads), The Metropolitan Museum of Art Open Access (CC0),
                and the Cleveland Museum of Art Open Access (CC0). Licence data is
                machine-read from each source at gather time — re-verify on the source
                page before commercial use. Not legal advice.
              </p>
            </div>
            <div className="shrink-0 text-xs text-muted-foreground sm:text-right">
              <p className="text-foreground/80">Research instrument · monograph project</p>
              <p>Nerses Malakjan — nerses.xyz</p>
              <p className="mt-1">Assembled October 2026</p>
            </div>
          </div>
        </div>
      </footer>

      {/* ---------------------------------------------------------- dialog */}
      <ImageDialog item={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </div>
  );
}
