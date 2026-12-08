import { useState } from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { HeartStraightIcon, PlayIcon, XIcon } from "@phosphor-icons/react"
import { PriceExplained } from "@/components/diamond/diamond-buy-form"
import { Spin360 } from "@/components/diamond/spin-360"
import { SpecList } from "@/components/diamond/diamond-specs"
import { useNotInTest } from "@/components/prototype/not-in-test"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { diamondTitle, type Diamond } from "@/data/diamonds"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Where the shopper came to the Diamond PLP from, which sets the page and its Quickview:
 *   loose    shopping loose diamonds (header Diamonds): no steps; Add to Ring, Add to Pendant or Add Loose Stone to Bag
 *   diamond  designing a ring (or pendant) starting with the diamond: step 1; Select this Diamond goes on to the settings
 *   setting  designing a ring starting with the setting: step 2; Select this Diamond goes on to Finishing Touches
 */
export type DyoJourney = "loose" | "diamond" | "setting"

/** Keeps the last stone while the dialog animates closed. */
function useLast<T>(value: T | null): T | null {
  const [last, setLast] = useState(value)
  if (value !== null && value !== last) setLast(value)
  return value ?? last
}

interface DyoQuickviewProps {
  diamond: Diamond | null
  journey: DyoJourney
  title?: string
  /** The 360° frame (face-up photo by default) */
  spin?: string
  /** "Select this Diamond" (diamond and setting journeys) */
  onSelect: (d: Diamond) => void
  /** Loose shopping: Add to Ring starts a ring with this diamond */
  onAddToRing: (d: Diamond) => void
  onFullDetails: (d: Diamond) => void
  /** "Understand the 4Cs": the Diamond PDP's 4Cs infographic, below the fold */
  onFourCs: (d: Diamond) => void
  onClose: () => void
}

/**
 * Diamond Quickview, finalised build (Figma "Diamond Quickview Options", Option 1 Catalog, 10183:70801): the photo
 * full bleed in a square half; name, diamond-only price, Carat / Clarity / Color / Cut; the actions for the journey.
 * Price Explained (setting + stone = ring total) only when a setting is already chosen.
 */
export function DyoQuickview({ diamond: current, journey, title, spin, onSelect, onAddToRing, onFullDetails, onFourCs, onClose }: DyoQuickviewProps) {
  const notInTest = useNotInTest()
  const diamond = useLast(current)
  const [playing, setPlaying] = useState(false)
  // Each stone opens on its photo.
  const [shown, setShown] = useState(current)
  if (current !== shown) {
    setShown(current)
    setPlaying(false)
  }
  const name = title ?? (diamond ? diamondTitle(diamond) : "")
  return (
    <Dialog open={current !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100svh-2rem)] grid-cols-1 gap-5 overflow-y-auto rounded-none bg-background p-5 pt-12 ring-0 shadow-xl md:max-w-230 md:grid-cols-2 md:gap-8 md:p-8"
      >
        {diamond && (
          <>
            <DialogPrimitive.Close render={<Button variant="ghost" size="icon" aria-label="Close" className="absolute top-2 right-2 md:hidden" />}>
              <XIcon />
            </DialogPrimitive.Close>
            <div className="relative aspect-square overflow-clip bg-secondary md:aspect-auto md:min-h-100">
              {playing ? (
                <Spin360 src={spin ?? diamond.image} alt={name} onStop={() => setPlaying(false)} />
              ) : (
                <>
                  <img src={diamond.image} alt={name} className="absolute inset-0 size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPlaying(true)}
                    className="absolute right-3 bottom-3 flex h-6 cursor-pointer items-center gap-2 p-1 text-xxs leading-3 font-semibold tracking-[1px] text-primary uppercase"
                  >
                    <PlayIcon className="size-4" />
                    360°
                  </button>
                </>
              )}
              <button type="button" aria-label="Save" onClick={() => notInTest("Saving")} className="absolute top-3 right-3 cursor-pointer p-1">
                <HeartStraightIcon className="size-4 text-primary" />
              </button>
            </div>

            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex items-start gap-4">
                <DialogPrimitive.Title className="flex-1 type-h4 font-medium text-primary">{name}</DialogPrimitive.Title>
                <DialogPrimitive.Close render={<Button variant="ghost" size="icon" aria-label="Close" className="max-md:hidden" />}>
                  <XIcon />
                </DialogPrimitive.Close>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="flex flex-1 items-baseline gap-2 font-semibold whitespace-nowrap text-muted-foreground">
                  <span className="text-lg leading-none">{formatPrice(diamond.price)}</span>
                  <span className="type-label-xs">Diamond only</span>
                </p>
                {journey === "setting" && <PriceExplained diamond={diamond} stoneName={title} />}
              </div>
              <SpecList diamond={diamond} order={["carat", "clarity", "color", "cut"]} />
              <Button variant="link" className="h-auto w-fit px-0" onClick={() => onFourCs(diamond)}>
                Understand the 4Cs
              </Button>
              <div className={cn("flex flex-col items-center", journey === "loose" ? "gap-2" : "gap-4")}>
                {journey === "loose" ? (
                  <>
                    <Button className="w-full" onClick={() => onAddToRing(diamond)}>
                      Add to Ring
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => notInTest("Pendant settings")}>
                      Add to Pendant
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => notInTest("Buying a loose diamond")}>
                      Add Loose Stone to Bag
                    </Button>
                  </>
                ) : (
                  <Button className="w-full" onClick={() => onSelect(diamond)}>
                    Select this Diamond
                  </Button>
                )}
                <Button variant="link" className="h-auto px-0 py-2" onClick={() => onFullDetails(diamond)}>
                  View Full Details
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
