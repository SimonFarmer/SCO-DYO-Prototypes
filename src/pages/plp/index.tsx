import { useEffect, useRef, useState } from "react"
import { FadersHorizontalIcon } from "@phosphor-icons/react"
import { DyoStepper } from "@/components/dyo/dyo-stepper"
import { BelowGridContent } from "@/components/plp/below-grid"
import { CollectionHero } from "@/components/plp/collection-hero"
import { DesktopFilterBar, MobileFilterBar } from "@/components/plp/filter-controls"
import { FilterPanel } from "@/components/plp/filter-panel"
import { MobileFilterDrawer } from "@/components/plp/mobile-filter-drawer"
import { ProductGrid } from "@/components/plp/product-grid"
import { useListing } from "@/components/plp/use-listing"
import { MobileBottomNav } from "@/components/site/mobile-bottom-nav"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { filterCount } from "@/data/plp"
import { ShapeChangeModal } from "@/flow/shape-change-modal"
import { cn, PAGE_MAX } from "@/lib/utils"

/**
 * Engagement Ring PLP: DYO step 1 (choose a setting), or Ready to Ship preset rings.
 * Figma SCO Drop 3b – Customizer › "Engagement Ring PLP" (desktop 7845:197922, mobile 7845:198032).
 */
export function EngagementRingPlp({
  filterNav = false,
}: {
  /**
   * DYO Prototypes Refined (Figma 10186:171810, "Transitional Nav"), phones: once the on-page Filter & Sort row scrolls
   * out the top, the bottom nav swaps to a full-width Filter & Sort button (with the active filter count) and Shop. It
   * opens the same Filter & Sort sheet (here with the "Move" motion); scrolling up brings the navigation back. The
   * header scrolls away and doesn't come back on scroll up: the sticky step bar is enough at the top.
   */
  filterNav?: boolean
} = {}) {
  const listing = useListing()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const filterRowRef = useRef<HTMLDivElement>(null)
  const { mode, collection } = listing
  const activeCount = filterCount(listing.filters)

  useEffect(() => {
    const previous = document.title
    document.title = `${mode === "rts" ? "Ready to Ship Engagement Rings" : collection?.title ?? "Engagement Rings"} | Shane Co.`
    return () => {
      document.title = previous
    }
  }, [mode, collection])

  return (
    <div className="min-h-svh bg-background">
      <SiteHeader navigation staticOnPhones={filterNav} />
      <main>
        <CollectionHero listing={listing} />
        {/* Ready to Ship is outside Design Your Own, so it has no progress stepper. */}
        {/* Full-flow study: the step bar's first divider lines up with the hero's (Figma "Hero Fix"). */}
        {mode === "dyo" && <DyoStepper current={1} showTotal={false} mobileTone="plp" alignToHero />}

        {/* Results capped at 1680px (PAGE_MAX), as the Settings PDP and the GLPs. */}
        <div id="plp-results" className={cn("scroll-mt-(--header-offset)", PAGE_MAX)}>
          <DesktopFilterBar listing={listing} sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((o) => !o)} />
          <MobileFilterBar listing={listing} activeCount={activeCount} onOpenFilters={() => setDrawerOpen(true)} rowRef={filterRowRef} />

          <div className="flex gap-16 px-margin-listing pb-14 lg:px-margin">
            {sidebarOpen && (
              <aside aria-label="Filters" className="hidden w-66.5 shrink-0 lg:block">
                <FilterPanel
                  mode={mode}
                  filters={listing.filters}
                  bounds={listing.bounds}
                  onToggle={listing.toggle}
                  onFulfil={listing.setFulfil}
                  onPrice={listing.setPrice}
                  onChange={(next) => listing.setFilters(next)}
                />
              </aside>
            )}
            <div className="min-w-0 flex-1">
              <ProductGrid listing={listing} wide={!sidebarOpen} />
            </div>
          </div>
        </div>

        <BelowGridContent />
      </main>
      <SiteFooter />
      <MobileBottomNav
        cta={
          filterNav
            ? {
                label: `Filter & Sort${activeCount > 0 ? ` (${activeCount})` : ""}`,
                icon: FadersHorizontalIcon,
                onClick: () => setDrawerOpen(true),
                watch: filterRowRef,
                revealOnScrollUp: true,
              }
            : undefined
        }
      />
      <MobileFilterDrawer listing={listing} open={drawerOpen} onClose={() => setDrawerOpen(false)} moveMotion={filterNav} />
      <ShapeChangeModal guard={listing.shapeGuard} />
    </div>
  )
}
