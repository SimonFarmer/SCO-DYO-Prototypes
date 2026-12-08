import { X } from "@phosphor-icons/react"
import { SpecRow, type ProductInfoTab } from "@/components/pdp/product-info"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { diamondDescription, diamondHighlights, diamondSpecs } from "@/data/diamond-copy"
import { diamondName, type Diamond } from "@/data/diamonds"

interface DiamondInfoDrawerProps {
  diamond: Diamond
  open: boolean
  onOpenChange: (open: boolean) => void
  tab: ProductInfoTab
  onTabChange: (tab: ProductInfoTab) => void
}

/**
 * Diamond Product Details drawer (finalised build): the Settings PDP's "Product Info Overlay" (Figma 7342:118093) for a
 * diamond. Right-hand side panel opened by "View Product Details"; the stone's photo, then Overview (description and
 * highlights) and Specifications (every grading-report fact) as tabs, the tab bar sticking while the panel scrolls.
 */
export function DiamondInfoDrawer({ diamond, open, onOpenChange, tab, onTabChange }: DiamondInfoDrawerProps) {
  const specs = diamondSpecs(diamond)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="gap-0 shadow-none data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:md:max-w-xl">
        <Tabs value={tab} onValueChange={(v) => onTabChange(v as ProductInfoTab)} className="min-h-0 flex-1 gap-0 overflow-y-auto">
          <header className="flex flex-col gap-6 bg-primary-foreground px-5 pt-6 pb-6 md:gap-8 md:px-10 md:pt-10 md:pb-8">
            <div className="flex items-center gap-6">
              <SheetTitle className="flex-1 type-h4 font-medium text-primary">{diamondName(diamond)}</SheetTitle>
              <SheetClose render={<Button variant="ghost" size="icon-sm" aria-label="Close product details" />}>
                <X className="size-5" />
              </SheetClose>
            </div>
            <div className="h-44 w-full shrink-0 bg-secondary md:h-64">
              <img src={diamond.image} alt={`${diamond.carat.toFixed(2)} ct diamond, top view`} className="size-full object-contain mix-blend-multiply" />
            </div>
          </header>

          <div className="sticky top-0 z-10 border-b border-border-subtle bg-primary-foreground px-5 md:px-10">
            <TabsList className="-mb-px border-b-0">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="specifications">Specifications</TabsTrigger>
            </TabsList>
          </div>

          <div>
            <TabsContent value="overview" className="flex flex-col gap-10 p-5 md:p-10">
              <div className="flex flex-col gap-4 text-sm text-primary">
                <p>{diamondDescription(diamond)}</p>
                <ul className="flex list-disc flex-col gap-1 pl-5">
                  {diamondHighlights(diamond).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
              <dl className="border-t border-border-subtle">
                <SpecRow label="Serial No." value={diamond.serial} last />
              </dl>
            </TabsContent>
            <TabsContent value="specifications" className="p-5 md:p-10">
              <dl>
                {specs.map((s, i) => (
                  <SpecRow key={s.label} label={s.label} value={s.value} last={i === specs.length - 1} />
                ))}
              </dl>
            </TabsContent>
          </div>
        </Tabs>

        <footer className="shrink-0 border-t border-muted bg-white px-5 py-5 md:px-10">
          <SheetClose render={<Button variant="outline" className="w-full px-6" />}>Close</SheetClose>
        </footer>
      </SheetContent>
    </Sheet>
  )
}
