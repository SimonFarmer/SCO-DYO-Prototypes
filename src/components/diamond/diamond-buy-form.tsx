import { EnvelopeSimpleIcon, HeartStraightIcon } from "@phosphor-icons/react"
import { EllipsisVertical, MessageCircle } from "lucide-react"
import type { ReactNode } from "react"
import { useNotInTest } from "@/components/prototype/not-in-test"
import { SpecList, SpecTiles, type SpecLayout } from "@/components/diamond/diamond-specs"
import { DeliveryOptions, DyoAssurances } from "@/components/pdp/setting-buy-form"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { PriceExplainedPopover } from "@/components/shared/price-explained-popover"
import { Separator } from "@/components/ui/separator"
import { diamondLab, diamondName, diamondTitle, type Diamond } from "@/data/diamonds"
import { formatPrice } from "@/lib/format"
import { useRingBuild } from "@/state/ring-build"

/** “Price explained” popover: setting + this stone = ring total (Figma 7336:167016). */
export function PriceExplained({ diamond, stoneName }: { diamond: Diamond; /** Overrides the stone line (Test 2: lab-grown and gemstones) */ stoneName?: string }) {
  const { setting } = useRingBuild()
  return (
    <PriceExplainedPopover
      rows={[
        { label: "Setting", name: setting.name, price: formatPrice(setting.price) },
        { label: "Stone", name: stoneName ?? diamondTitle(diamond).replace(" ct ", " ct Brilliant "), price: formatPrice(diamond.price) },
      ]}
      total={formatPrice(setting.price + diamond.price)}
    />
  )
}

interface DiamondBuyFormProps {
  diamond: Diamond
  /** Spec layout under “Diamond Quality” — Test 3.2 compares tiles (A) and a list (B). */
  specLayout: SpecLayout
  onSelect: () => void
  onViewDetails: () => void
  /** "Understand the 4Cs": scrolls to the Four C's report card below (the flows); without it, "not part of this test" (Test 3). */
  onUnderstand4Cs?: () => void
  /** The "More options" (⋯) menu beside Select; the flows drop it. */
  moreMenu?: boolean
  /** Finalised build: two lines of the description above "View Product Details" (as the Settings PDP). */
  description?: string
  /** Finalised build: Price Explained only once a setting is chosen (start with a setting). Default on. */
  priceExplained?: boolean
  /** Finalised build: the journey's actions in place of Select this Diamond (loose: Add to Ring / Pendant / Bag). */
  actions?: ReactNode
}

/** Right-hand column of the Diamond PDP (Figma 7375:134824 list / 7375:129294 tiles). */
export function DiamondBuyForm({ diamond, specLayout, onSelect, onViewDetails, onUnderstand4Cs, moreMenu = true, description, priceExplained = true, actions }: DiamondBuyFormProps) {
  const notInTest = useNotInTest()
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4">
            <h1 className="type-h2 font-medium text-primary">{diamondName(diamond)}</h1>
            <p className="text-sm leading-none font-medium text-muted-foreground">Serial No. {diamond.serial}</p>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="flex items-baseline gap-1.5">
                <span className="text-lg font-semibold text-primary">{formatPrice(diamond.price)}</span>
                <span className="type-label-xs font-medium text-muted-foreground">Diamond only price</span>
              </span>
              {priceExplained && (
                <>
                  <span className="text-sm leading-none font-medium text-muted-foreground" aria-hidden>
                    ∙
                  </span>
                  <PriceExplained diamond={diamond} />
                </>
              )}
            </div>
          </div>
          {description ? (
            // Finalised build (Figma 10254:499662): two lines of the description, truncated, then the details drawer.
            <div className="flex flex-col gap-2">
              <p className="line-clamp-2 text-sm font-medium text-muted-foreground">{description}</p>
              <Button variant="link" className="h-auto w-fit px-0 py-2" onClick={onViewDetails}>
                View Product Details
              </Button>
            </div>
          ) : (
            <Button variant="link" className="h-auto px-0 w-fit py-2" onClick={onViewDetails}>
              View product details
            </Button>
          )}
        </div>
        <Separator className="my-3 bg-muted" />
        <section className="flex flex-col gap-6" aria-labelledby="diamond-quality">
          <h2 id="diamond-quality" className="type-h4 font-medium text-primary">
            Diamond Quality
          </h2>
          <div className="flex flex-col gap-4">
            {specLayout === "tiles" ? (
              <SpecTiles diamond={diamond} order={["carat", "clarity", "color", "cut"]} />
            ) : (
              <SpecList diamond={diamond} order={["carat", "cut", "color", "clarity"]} />
            )}
            <div className="flex items-center gap-3">
              <Button variant="link" className="h-auto px-0 py-2" onClick={() => notInTest(`The ${diamondLab(diamond)} certificate`)}>
                {diamondLab(diamond)} Certified
              </Button>
              <span aria-hidden className="type-label-xs text-primary">
                ∙
              </span>
              {/* The flows: down to the Four C's report card. Test 3: 4Cs education is Test 3.3 (later), so inert. */}
              <Button variant="link" className="h-auto px-0 py-2" onClick={onUnderstand4Cs ?? (() => notInTest("4Cs education"))}>
                Understand the 4Cs
              </Button>
            </div>
          </div>
        </section>
        <Separator className="my-3 bg-muted" />
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="flex w-full flex-col gap-2">
          {actions ?? (
          <div className="flex gap-2">
            <Button className="flex-1" onClick={onSelect}>
              Select this Diamond
            </Button>
            {moreMenu && (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More options" />}>
                  <EllipsisVertical />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => notInTest("Editing ring size")}>Edit Ring Size</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => notInTest("Reviewing your design")}>Review your design</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => notInTest("Sharing")}>Share</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          )}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 px-6" onClick={() => notInTest("Saving")}>
              <HeartStraightIcon />
              Save
            </Button>
            <Button variant="outline" className="flex-1 px-6" onClick={() => notInTest("Drop a hint")}>
              <EnvelopeSimpleIcon />
              Drop a Hint
            </Button>
          </div>
        </div>
        <Button variant="link" className="h-auto px-0 gap-2 py-2" onClick={() => notInTest("Chat")}>
          <MessageCircle />
          Chat with a Jewelry Consultant
        </Button>
      </div>
      <DyoAssurances />
      <DeliveryOptions />
    </div>
  )
}
