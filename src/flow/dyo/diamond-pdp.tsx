import { useState } from "react"
import { useParams, useSearchParams } from "react-router"
import { DiamondInfoDrawer } from "@/components/diamond/diamond-info-drawer"
import { DiamondPdp } from "@/components/diamond/diamond-pdp"
import { DyoStepper } from "@/components/dyo/dyo-stepper"
import type { ProductInfoTab } from "@/components/pdp/product-info"
import { useNotInTest } from "@/components/prototype/not-in-test"
import { Button } from "@/components/ui/button"
import { diamondDescription } from "@/data/diamond-copy"
import { DIAMONDS } from "@/data/diamonds"
import { useLandOnSection } from "@/flow/stone/diamond-pages"
import { findFlowDiamond } from "@/flow/stone/find-diamond"
import { useFlowSelectDiamond } from "@/flow/stone/use-flow-stone"
import { useRingBuild } from "@/state/ring-build"
import type { DyoJourney } from "./dyo-quickview"

const JOURNEYS: DyoJourney[] = ["loose", "diamond", "setting"]

/**
 * Finalised DYO build · Diamond PDP (Figma SCO Drop 3b "Diamond PDP — DYO Step 6", 10254:499662), reached from the
 * Diamond PLP's Quickview (View Full Details, Understand the 4Cs) in any journey (`?journey=`, as the PLP):
 *   loose    no step bar; Add to Ring / Add to Pendant / Add Loose Stone to Bag; no Price Explained
 *   diamond  step 1 Stone; Select this Diamond goes on to the settings in its shape; no Price Explained (no setting)
 *   setting  step 2 Stone; Price Explained; Select this Diamond goes on to Finishing Touches
 * Changes from user testing: two lines of description above View Product Details, which opens the Product Details
 * drawer (Overview / Specifications tabs, as the Settings PDP); the 360° tile turns the stone with drag/swipe
 * instructions; the proportion diagrams are drawn in the stone's own shape.
 */
export function DyoDiamondPdp() {
  const [params] = useSearchParams()
  const notInTest = useNotInTest()
  const select = useFlowSelectDiamond()
  const { chosen, start } = useRingBuild()
  const diamond = findFlowDiamond(useParams().id) ?? DIAMONDS[0]
  const asked = params.get("journey") as DyoJourney | null
  const journey: DyoJourney = asked && JOURNEYS.includes(asked) ? asked : chosen.setting ? "setting" : start === "stone" ? "diamond" : "loose"
  const [details, setDetails] = useState(false)
  const [tab, setTab] = useState<ProductInfoTab>("overview")
  useLandOnSection(params.get("section"), diamond.id)

  const stepper =
    journey === "loose" ? null : journey === "diamond" ? (
      <DyoStepper current={1} start="stone" showTotal={false} contained />
    ) : (
      <DyoStepper current={2} contained />
    )
  const looseActions = (
    <div className="flex flex-col gap-2">
      <Button onClick={() => select(diamond)}>Add to Ring</Button>
      <Button variant="outline" onClick={() => notInTest("Pendant settings")}>
        Add to Pendant
      </Button>
      <Button variant="outline" onClick={() => notInTest("Buying a loose diamond")}>
        Add Loose Stone to Bag
      </Button>
    </div>
  )

  return (
    <>
      <DiamondPdp
        key={diamond.id}
        diamond={diamond}
        specLayout="tiles"
        start={journey === "setting" ? "setting" : "stone"}
        onSelect={() => select(diamond)}
        stickyBar
        stepper={stepper}
        spin360
        buyForm={{
          description: diamondDescription(diamond),
          priceExplained: journey === "setting",
          onViewDetails: () => {
            setTab("overview")
            setDetails(true)
          },
          ...(journey === "loose" ? { actions: looseActions } : {}),
        }}
      />
      <DiamondInfoDrawer diamond={diamond} open={details} onOpenChange={setDetails} tab={tab} onTabChange={setTab} />
    </>
  )
}
