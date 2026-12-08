import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"
import { isFinalFlow, useFlow, useFlowPath } from "@/flow/flow-context"
import { ArrowLeftIcon, ArrowRightIcon, CaretRightIcon, CheckIcon, HandbagIcon, MagicWandIcon, XIcon } from "@phosphor-icons/react"
import { Breadcrumb, type Crumb } from "@/components/site/breadcrumb"
import { useNotInTest } from "@/components/prototype/not-in-test"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { PLP_PATH, RTS_PATH, SHAPES, STYLES, settingImage, toggleFilter, type ListingFilters } from "@/data/plp"
import { scrollAfterUnlock, scrollToResults } from "@/lib/scroll-to-results"
import { cn } from "@/lib/utils"
import type { Listing, PlpVariant } from "./use-listing"

type ExploreKey = "style" | "shape"

const EXPLORE: { key: ExploreKey; label: string }[] = [
  { key: "style", label: "Setting Style" },
  { key: "shape", label: "Stone Shape" },
]

/** Variant B pictures each stone shape set in the Timeless Solitaire (14k white gold, item 41004893). */
const SHAPE_PHOTO_ITEM = "41004893"

/** Finalised flows, hero Option B (Figma 10088:251825): a line under each tile, as the style filter's list (Option D). */
const STYLE_LINES: Record<string, string> = {
  classic: "A single centre stone on a plain band",
  halo: "A ring of small diamonds around the centre stone",
  pave: "Small diamonds set along the band",
  cathedral: "Arches lift the centre stone above the band",
  vintage: "Detailed, heirloom-inspired metalwork",
  swirl: "A band that twists around the centre stone",
  "three-stone": "A centre stone between two side stones",
}
const SHAPE_LINES: Record<string, string> = {
  round: "The most sparkle of any shape",
  pear: "A teardrop with one graceful point",
  oval: "Elongates the finger, looks larger",
  asscher: "A square step cut, hall-of-mirrors look",
  marquise: "Long and pointed, the largest look per carat",
  cushion: "A soft square with a vintage glow",
  heart: "The most romantic, symbolic shape",
  emerald: "Long step cuts with clean flashes",
  princess: "A crisp square with modern brilliance",
  radiant: "Clean lines with round-like sparkle",
}

const tilesFor = (key: ExploreKey, variant: PlpVariant) =>
  key === "style"
    ? STYLES.map((s) => ({
        id: s.id,
        label: s.label,
        image: s.image,
        icon: false,
        line: STYLE_LINES[s.id],
      }))
    : SHAPES.map((s) => ({
        id: s.id,
        label: s.label,
        image: variant === "B" ? settingImage(SHAPE_PHOTO_ITEM, s.id) : s.icon,
        icon: variant !== "B",
        line: SHAPE_LINES[s.id],
      }))

/** Round checkbox on the finalised flows' style tiles (hero Option A, sidebar Option E): 20px, ticked when on. */
export function RoundCheck({ checked, className }: { checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-5 items-center justify-center rounded-full border",
        checked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
        className,
      )}
    >
      {checked && <CheckIcon className="size-3" weight="bold" />}
    </span>
  )
}

const DYO_COPY =
  "Create the perfect custom engagement ring, uniquely built for you. Start designing your own Gemstone or Diamond engagement ring by choosing a setting or a stone."
/** Full-flow study (Flows A and B): the Ready to Ship copy from Figma "Hero Fix" (8265:101093). */
const STUDY_RTS_COPY = "Beautiful engagement rings with the center stone already set. Ready to ship, or pick up in store."
const RTS_COPY =
  "Beautiful engagement rings with the center stone already set, ready to ship or pick up in store. Prefer to choose every detail? Switch to Design Your Own."

/**
 * Design Your Own / Ready to Ship switch (Figma hero "Fullfilment Filters"): two joined tiles, icon over
 * label. The active tile has the heavy charcoal border; the other drops the edge it shares with it.
 */
function ModeToggle({ mode, shape }: { mode: Listing["mode"]; shape?: string }) {
  const navigate = useNavigate()
  const flowPath = useFlowPath()
  // Full flows: the stone shape carries across Design Your Own / Ready to Ship, so switching back keeps it.
  const flow = useFlow()
  const notInTest = useNotInTest()
  const go = (to: string) => {
    // Full-flow study: Ready to Ship is outside the test, so the switch only says so.
    if (flow?.study && to === RTS_PATH) return notInTest("Ready to Ship rings", "test", true)
    navigate(flowPath(flow && shape ? `${to}?shape=${shape}` : to))
    window.scrollTo({ top: 0 })
  }
  const item = (active: boolean, side: "left" | "right", label: string, Icon: typeof MagicWandIcon, to: string) => (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => !active && go(to)}
      className={cn(
        "flex flex-1 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm bg-background px-2 py-3 type-label-xs text-primary lg:px-5",
        active ? "border-2 border-primary" : "border border-border-subtle hover:border-border",
        !active && (side === "left" ? "border-r-0" : "border-l-0"),
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
  return (
    <div className="flex w-full" role="group" aria-label="Shopping mode">
      {item(mode === "dyo", "left", "Design Your Own", MagicWandIcon, PLP_PATH)}
      {item(mode === "rts", "right", "Ready to Ship", HandbagIcon, RTS_PATH)}
    </div>
  )
}

/** Image tile used by the desktop carousel and the mobile drawer. */
function ExploreTile({
  tile,
  selected,
  onClick,
  className,
  look,
}: {
  tile: ReturnType<typeof tilesFor>[number]
  selected: boolean
  onClick: () => void
  className?: string
  /** Finalised flows: "check" (Option A) or "guided" (Option B); the tested tile otherwise. */
  look?: "check" | "guided"
}) {
  if (look)
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        className={cn("group flex cursor-pointer flex-col gap-4 text-left", className)}
      >
        <span
          className={cn(
            "relative flex aspect-square w-full items-center justify-center bg-background",
            look === "check" && selected ? "border-2 border-primary" : "border-2 border-transparent",
            look === "guided" && selected && "border-primary",
            !selected && "group-hover:border-border-subtle",
          )}
        >
          <img src={tile.image} alt="" className={cn("object-contain mix-blend-multiply", tile.icon ? "size-1/3" : "size-full")} />
          {look === "check" && <RoundCheck checked={selected} className="absolute top-3 right-3" />}
        </span>
        <span className="flex flex-col gap-3">
          <span className="type-label-xs text-primary">{tile.label}</span>
          {look === "guided" && <span className="type-caption text-muted-foreground">{tile.line}</span>}
        </span>
      </button>
    )
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn("group flex cursor-pointer flex-col gap-4 text-left", className)}
    >
      <span
        className={cn(
          "flex aspect-square w-full items-center justify-center border bg-background",
          selected ? "border-primary" : "border-transparent group-hover:border-border-subtle",
        )}
      >
        <img src={tile.image} alt="" className={cn("object-contain mix-blend-multiply", tile.icon ? "size-1/3" : "size-full")} />
      </span>
      <span className={cn("type-label-xs text-primary underline underline-offset-4", selected && "decoration-2")}>{tile.label}</span>
    </button>
  )
}

/**
 * Option A's active chips and live count (Figma 10088:251805): each picked style or shape as "Halo ✕", then
 * Clear all and the result count, between the tiles and the grid.
 */
function ActiveChips({ listing }: { listing: Listing }) {
  const picked = [
    ...listing.filters.style.map((id) => ({ key: "style" as const, id, label: STYLES.find((x) => x.id === id)?.label ?? id })),
    ...listing.filters.shape.map((id) => ({ key: "shape" as const, id, label: SHAPES.find((x) => x.id === id)?.label ?? id })),
  ]
  if (!picked.length) return <span className="mr-auto" />
  return (
    <div className="mr-auto flex min-w-0 flex-wrap items-center gap-2">
      {picked.map((p) => (
        <button
          key={`${p.key}-${p.id}`}
          type="button"
          onClick={() => listing.toggle(p.key, p.id)}
          aria-label={`Remove ${p.label}`}
          className="flex h-8 cursor-pointer items-center gap-2 rounded-full border border-primary bg-background pr-3 pl-4 type-label-xs text-primary"
        >
          {p.label}
          <XIcon className="size-3" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => listing.setFilters({ ...listing.filters, style: [], shape: [] })}
        className="cursor-pointer px-2 type-label-xs text-primary underline underline-offset-4"
      >
        Clear all
      </button>
      <button type="button" onClick={scrollToResults} className="cursor-pointer type-caption text-muted-foreground hover:text-primary">
        {listing.countFor(listing.filters).toLocaleString("en-US")} results
      </button>
    </div>
  )
}

/** Desktop "Explore by" carousel: Setting Style | Stone Shape tabs, tiles apply the filter immediately. */
function ExploreCarousel({ listing, look }: { listing: Listing; look?: "check" | "guided" }) {
  // Open on the facet the shopper arrived with (e.g. a stone-shape landing page).
  const [tab, setTab] = useState<ExploreKey>(listing.filters.shape.length && !listing.filters.style.length ? "shape" : "style")
  const track = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  const update = () => {
    const el = track.current
    if (!el) return
    setCanPrev(el.scrollLeft > 1)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }
  useEffect(() => {
    const el = track.current
    if (!el) return
    el.scrollTo({ left: 0 })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [tab])

  const scroll = (dir: 1 | -1) =>
    track.current?.scrollBy({
      left: dir * track.current.clientWidth * 0.8,
      behavior: "smooth",
    })

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <p className="type-label-xs text-muted-foreground">
        {look === "check" ? (
          <>
            Filter by <span className="font-normal">∙</span> Select as many as you like
          </>
        ) : look === "guided" ? (
          tab === "style" ? "Which style are you drawn to?" : "Which stone shape do you love?"
        ) : (
          "Explore by"
        )}
      </p>
      <div className="flex min-w-0 flex-col gap-5">
        <div role="tablist" className="flex gap-4">
          {EXPLORE.map((e) => (
            <button
              key={e.key}
              role="tab"
              type="button"
              aria-selected={tab === e.key}
              onClick={() => setTab(e.key)}
              className={cn(
                "cursor-pointer border-b-2 pb-1 type-h4 text-primary",
                tab === e.key ? "border-primary" : "border-transparent text-muted-foreground hover:text-primary",
              )}
            >
              {e.label}
            </button>
          ))}
        </div>
        <div ref={track} onScroll={update} className="flex snap-x gap-2 overflow-x-auto pt-1 [scrollbar-width:none]" role="tabpanel">
          {tilesFor(tab, listing.variant).map((t) => (
            <ExploreTile
              key={t.id}
              tile={t}
              selected={listing.filters[tab].includes(t.id)}
              look={look}
              onClick={() => {
                // Option B is one pick per tab: a new tile replaces the last, the same tile clears it.
                if (look === "guided") {
                  const on = listing.filters[tab].includes(t.id)
                  listing.setFilters({ ...listing.filters, [tab]: on ? [] : [t.id] })
                } else listing.toggle(tab, t.id)
                // Option A keeps the shopper in the block to pick more; the chips below show what's applied.
                if (look !== "check") scrollToResults()
              }}
              className="w-category-wayfinder-hero shrink-0 snap-start"
            />
          ))}
        </div>
        <div className="flex items-center justify-end gap-2">
          {look === "check" && <ActiveChips listing={listing} />}
          <Button variant="outline" size="icon" aria-label="Previous" disabled={!canPrev} onClick={() => scroll(-1)}>
            <ArrowLeftIcon />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next" disabled={!canNext} onClick={() => scroll(1)}>
            <ArrowRightIcon />
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * Mobile "Explore by" drawer (Figma "Mobile - Setting Style or Stone Shape Filter", 7845:198033).
 * Choices are pending until "View N Items", which shows the live result count.
 */
function ExploreDrawer({ listing, open, onClose }: { listing: Listing; open: ExploreKey | null; onClose: () => void }) {
  const [pending, setPending] = useState<ListingFilters>(listing.filters)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setPending(listing.filters)
  }
  const key = open ?? wasOpen ?? "style"
  const count = listing.countFor(pending)
  const toggle = (id: string) => setPending((p) => toggleFilter(p, key, id))
  // Set by "View N Items"; the scroll waits until the drawer has closed and released its scroll lock.
  const applied = useRef(false)

  return (
    <Sheet
      open={!!open}
      onOpenChange={(o) => !o && onClose()}
      onOpenChangeComplete={(o) => {
        if (o || !applied.current) return
        applied.current = false
        scrollAfterUnlock()
      }}
    >
      <SheetContent side="bottom" showCloseButton={false} className="top-auto! max-h-[calc(100svh-12rem)] border-t-0 lg:hidden">
        <div className="flex items-center justify-between px-margin pt-6 pb-4">
          <SheetTitle className="type-h4 font-normal text-primary">{EXPLORE.find((e) => e.key === key)?.label}</SheetTitle>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 cursor-pointer items-center justify-center text-primary"
          >
            <XIcon className="size-5" weight="light" />
          </button>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-x-3 gap-y-6 overflow-y-auto px-margin pb-6">
          {tilesFor(key, listing.variant).map((t) => (
            <ExploreTile
              key={t.id}
              tile={t}
              selected={pending[key].includes(t.id)}
              onClick={() => toggle(t.id)}
              className="[&>span:first-child]:bg-secondary"
            />
          ))}
        </div>
        <div className="border-t border-border-subtle px-margin py-5">
          <Button
            className="w-full"
            disabled={count === 0}
            onClick={() => {
              listing.setFilters(pending)
              applied.current = true
              onClose()
            }}
          >
            {count === 0 ? "No Matching Items" : `View ${count.toLocaleString("en-US")} Items`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

/** Mobile "Explore by" pills: Setting Style and Stone Shape open the drawer. */
function ExplorePills({ filters, onOpen }: { filters: ListingFilters; onOpen: (key: ExploreKey) => void }) {
  return (
    <div className="flex gap-2 lg:hidden">
      {EXPLORE.map((e) => {
        const n = filters[e.key].length
        return (
          <button
            key={e.key}
            type="button"
            onClick={() => onOpen(e.key)}
            className={cn(
              "flex h-10 cursor-pointer items-center gap-2 rounded-full border bg-background pr-4 pl-5 type-label-xs whitespace-nowrap text-primary",
              n ? "border-primary" : "border-border-subtle",
            )}
          >
            {e.label}
            {n > 0 && ` (${n})`}
            <CaretRightIcon className="size-4" />
          </button>
        )
      })}
    </div>
  )
}

/**
 * Collection Hero (desktop 7845:197922, mobile 7845:198032). Mobile stacks eyebrow and title, the Explore
 * pills, the copy, then the mode toggle, on a stone-to-white gradient. Desktop keeps a flat stone fill
 * with the intro column beside the Explore carousel.
 */
export function CollectionHero({ listing }: { listing: Listing }) {
  const { mode, collection, filters } = listing
  const [readMore, setReadMore] = useState(false)
  const [drawer, setDrawer] = useState<ExploreKey | null>(null)

  const flow = useFlow()
  // Full-flow study (Flows A and B): the header's Design Your Own and Ready to Ship pages follow Figma "Hero Fix"
  // (8265:101093): "… Engagement Ring" titles, no eyebrow, the mode toggle under the title, then the copy.
  const final = isFinalFlow(flow?.base)
  // The finalised flows follow the same Figma hero ("Customizer Hero", 10068:182684): toggle under the title.
  const study = !!flow?.study || final
  const look = final ? (flow?.config.hero === "B" ? "guided" : "check") : undefined
  const title =
    mode === "rts"
      ? study
        ? "Ready to Ship Engagement Ring"
        : "Ready to Ship Engagement Rings"
      : (collection?.title ?? (study ? "Design Your Own Engagement Ring" : "Engagement Rings"))
  const crumbs: Crumb[] = [{ label: "Home", to: "/shop" }]
  if (mode === "rts" || collection) crumbs.push({ label: "Engagement Rings", to: PLP_PATH })
  crumbs.push(study && mode === "rts" ? "Ready to Ship" : title)
  // Full flow: DYO pages end the trail on "Design Your Own" (benchmarks); the moderator can hide it.
  const inFlowDyo = !!flow && mode === "dyo"
  if (inFlowDyo) {
    crumbs[crumbs.length - 1] = collection ? { label: title, to: `${PLP_PATH}/${collection.slug}` } : { label: "Engagement Rings", to: PLP_PATH }
    crumbs.push("Design Your Own")
  }
  const showCrumbs = !inFlowDyo || flow.config.crumbs
  const copy = mode === "rts" ? (study ? STUDY_RTS_COPY : RTS_COPY) : (collection?.description ?? DYO_COPY)
  const copyBlock = (
    <div className="flex flex-col items-start gap-1">
      <p className={cn("text-sm leading-5 text-primary lg:text-base lg:leading-6", !readMore && "max-lg:line-clamp-2")}>{copy}</p>
      <button
        type="button"
        onClick={() => setReadMore((r) => !r)}
        className="cursor-pointer type-label-xs text-primary underline underline-offset-4 lg:hidden"
      >
        {readMore ? "Read Less" : "Read More"}
      </button>
    </div>
  )

  return (
    <section className="flex flex-col gap-8 bg-linear-to-b from-secondary from-32% to-secondary/0 px-page pt-5 pb-8 lg:bg-secondary lg:bg-none lg:pb-10">
      {showCrumbs && <Breadcrumb items={crumbs} className="p-0" />}

      <div className="flex flex-col lg:flex-row lg:gap-16">
        {study ? (
          // Figma "Hero Fix": title, the mode toggle, then the copy, 32px apart. Phones keep the toggle last.
          <div className="flex flex-col gap-6 lg:w-guided-intent lg:shrink-0 lg:gap-8 lg:border-r lg:border-border-subtle lg:pr-16 lg:pb-7">
            <h1 className="type-h2 text-primary">{title}</h1>
            <ExplorePills filters={filters} onOpen={setDrawer} />
            <div className="max-lg:order-last">
              <ModeToggle mode={mode} shape={listing.filters.shape[0]} />
            </div>
            {copyBlock}
          </div>
        ) : (
        <div className="flex flex-col gap-6 lg:w-guided-intent lg:shrink-0 lg:gap-8 lg:border-r lg:border-border-subtle lg:pr-16 lg:pb-7">
          <div className="flex flex-col gap-6 lg:gap-4">
            <div className="flex flex-col gap-3">
              {/* Ready to Ship sits outside Design Your Own, so it has no eyebrow. */}
              {mode === "dyo" && (
                <p className="type-label-xs text-muted-foreground">
                  Design Your Own <span className="font-normal">∙</span> <span className="font-medium">Select Your Setting</span>
                </p>
              )}
              <h1 className="type-h2 text-primary">{title}</h1>
            </div>
            <ExplorePills filters={filters} onOpen={setDrawer} />
            {copyBlock}
          </div>
          <div className="lg:pt-4">
            <ModeToggle mode={mode} shape={listing.filters.shape[0]} />
          </div>
        </div>
        )}

        {/* Desktop carousel */}
        <div className="hidden min-w-0 flex-1 lg:flex">
          <ExploreCarousel key={`${mode}-${collection?.slug ?? ""}`} listing={listing} look={look} />
        </div>
      </div>
      <ExploreDrawer listing={listing} open={drawer} onClose={() => setDrawer(null)} />
    </section>
  )
}
