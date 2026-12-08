import { BrowserRouter, Route, Routes } from "react-router"
import { NotInTestProvider } from "@/components/prototype/not-in-test"
import { NaturalDiamondPdp, NaturalDiamondsGlp } from "@/pages/diamonds"
import { AccordionFinish, AccordionRecommendations, AccordionReview, AccordionSetting, AccordionStone, AccordionStoneSticky, AccordionStoneStickyZoom, AccordionStoneStickyZoomCentred } from "@/flow/accordion/accordion-pages"
import { ACCORDION_BASE, DYO_BASE, FINAL_ACCORDION_BASE, FINAL_STEPS_BASE, FlowLayout, REFINED_PLP_BASE, REFINED_STICKY_BASE, REFINED_ZOOM_BASE, REFINED_ZOOM_LG_BASE, STUDY_A_BASE, STUDY_B_BASE } from "@/flow/flow-context"
import { DyoDiamondsPlp } from "@/flow/dyo/diamonds-plp"
import { DyoDiamondPdp } from "@/flow/dyo/diamond-pdp"
import { StudyStart } from "@/flow/study/study"
import { FlowSettingPdp } from "@/flow/pages/flow-setting"
import { FlowAddedToBag, FlowRingReviewB, FlowStep3 } from "@/flow/finish/finish-pages"
import { FlowDiamondPdp } from "@/flow/stone/diamond-pages"
import { FlowDiamondsPlp } from "@/flow/stone/diamonds-plp"
import { FlowStonePreferences } from "@/flow/stone/preferences-page"
import { FlowStoneRecommendations } from "@/flow/stone/recommendations-page"
import { Blank, Home } from "@/pages/home"
import { RefinedHome } from "@/pages/refined"
import { EngagementRingPlp } from "@/pages/plp"
import { StoreHome } from "@/pages/plp/store-home"
import { Test1 } from "@/pages/test-1"
import { Test2 } from "@/pages/test-2"
import { Test2DiamondsPlp } from "@/pages/test-2/diamonds-plp"
import { Test2Recommendations } from "@/pages/test-2/recommendations"
import { Test3Done, Test3Quickview, Test3QuickviewPdp, Test3Specs } from "@/pages/test-3"
import { Test4 } from "@/pages/test-4"
import { AddedToBag } from "@/pages/test-4/added-to-bag"
import { RingReviewB } from "@/pages/test-4/ring-review-b"
import { RingBuildProvider } from "@/state/ring-build"

export default function App() {
  // No startTransition: pages call window.scrollTo right after navigate, and a transition kept the old page
  // on screen (scrolled to its top) for a beat before the new one showed, a visible flash.
  return (
    <BrowserRouter useTransitions={false}>
      <NotInTestProvider>
        <RingBuildProvider>
          <Routes>
            {/* The root is the prototype list (the header logo returns here).
                Participants get one standalone URL per variant (/test-1/a …); unknown URLs are blank. */}
            <Route path="/" element={<Home />} />
            <Route path="/refined" element={<RefinedHome />} />
            <Route path="/shop" element={<StoreHome />} />
            <Route path="/engagement-rings" element={<EngagementRingPlp />} />
            <Route path="/engagement-rings/:slug" element={<EngagementRingPlp />} />
            <Route path="/natural-diamonds" element={<NaturalDiamondsGlp />} />
            <Route path="/natural-diamonds/:id" element={<NaturalDiamondPdp />} />
            <Route path="/test-1/:variant?" element={<Test1 />} />
            <Route path="/test-2/:variant?" element={<Test2 />} />
            <Route path="/test-2/:variant/recommendations" element={<Test2Recommendations />} />
            <Route path="/test-2/:variant/diamonds" element={<Test2DiamondsPlp />} />
            <Route path="/test-3-quickview/:variant?" element={<Test3Quickview />} />
            <Route path="/test-3-quickview/:variant/diamond/:id" element={<Test3QuickviewPdp />} />
            <Route path="/test-3-quickview/:variant/review" element={<Test3Done />} />
            <Route path="/test-3-specs/:variant?" element={<Test3Specs />} />
            <Route path="/test-3-specs/:variant/review" element={<Test3Done />} />
            {/* Finalised DYO build (after the usability tests): the winning variants, built page by page to the latest
                designs, under its own base and build so every test and study stays as it was tested. */}
            <Route path={DYO_BASE} element={<FlowLayout base={DYO_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<FlowSettingPdp />} />
              <Route path="stone" element={<FlowStonePreferences />} />
              <Route path="stone/recommendations" element={<FlowStoneRecommendations />} />
              <Route path="diamonds" element={<DyoDiamondsPlp />} />
              <Route path="diamond/:id" element={<DyoDiamondPdp />} />
              <Route path="finish" element={<FlowStep3 />} />
              <Route path="review" element={<FlowRingReviewB />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* Finalised flows (Figma "DESIGNS" pages): the refined designs end to end, as a step-by-step flow and an
                accordion flow, each under its own base and build. The Diamond PLP and PDP are /dyo's. */}
            <Route path={FINAL_STEPS_BASE} element={<FlowLayout base={FINAL_STEPS_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<FlowSettingPdp />} />
              <Route path="stone" element={<FlowStonePreferences />} />
              <Route path="stone/recommendations" element={<FlowStoneRecommendations />} />
              <Route path="diamonds" element={<DyoDiamondsPlp />} />
              <Route path="diamond/:id" element={<DyoDiamondPdp />} />
              <Route path="finish" element={<FlowStep3 />} />
              <Route path="review" element={<FlowRingReviewB />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            <Route path={FINAL_ACCORDION_BASE} element={<FlowLayout base={FINAL_ACCORDION_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<AccordionSetting />} />
              <Route path="stone" element={<AccordionStone />} />
              <Route path="stone/recommendations" element={<AccordionRecommendations />} />
              <Route path="diamonds" element={<DyoDiamondsPlp />} />
              <Route path="diamond/:id" element={<DyoDiamondPdp />} />
              <Route path="finish" element={<AccordionFinish />} />
              <Route path="review" element={<AccordionReview />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* Full DYO flow (Test 5, moderated): its own routes and build, so the tests above stay untouched. */}
            <Route path="/flow" element={<FlowLayout />}>
              <Route index element={<StoreHome />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<FlowSettingPdp />} />
              <Route path="stone" element={<FlowStonePreferences />} />
              <Route path="stone/recommendations" element={<FlowStoneRecommendations />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<FlowStep3 />} />
              <Route path="review" element={<FlowRingReviewB />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* Accordion steps flow (a separate moderated flow test): same entry, detours and end screen as /flow,
                its own step pages, config and build. */}
            <Route path={ACCORDION_BASE} element={<FlowLayout base={ACCORDION_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<AccordionSetting />} />
              <Route path="stone" element={<AccordionStone />} />
              <Route path="stone/recommendations" element={<AccordionRecommendations />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<AccordionFinish />} />
              <Route path="review" element={<AccordionReview />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* Full-flow study (A/B of the two flows, split into four tasks): each flow's pages under its own base and
                build, plus each task's entry link (/study/a/part/1 … /study/b/part/4). */}
            <Route path={STUDY_A_BASE} element={<FlowLayout base={STUDY_A_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="part/:n" element={<StudyStart />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<FlowSettingPdp />} />
              <Route path="stone" element={<FlowStonePreferences />} />
              <Route path="stone/recommendations" element={<FlowStoneRecommendations />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<FlowStep3 />} />
              <Route path="review" element={<FlowRingReviewB />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            <Route path={STUDY_B_BASE} element={<FlowLayout base={STUDY_B_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="part/:n" element={<StudyStart />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<AccordionSetting />} />
              <Route path="stone" element={<AccordionStone />} />
              <Route path="stone/recommendations" element={<AccordionRecommendations />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<AccordionFinish />} />
              <Route path="review" element={<AccordionReview />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* DYO Prototypes Refined (/refined): sticky preview. A copy of Flow B (/study/b) under its own base and build,
                with the stone step's compact sticky image on phones; every other page is Flow B's own. */}
            <Route path={REFINED_STICKY_BASE} element={<FlowLayout base={REFINED_STICKY_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="part/:n" element={<StudyStart />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<AccordionSetting />} />
              <Route path="stone" element={<AccordionStoneSticky />} />
              <Route path="stone/recommendations" element={<AccordionStoneSticky />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<AccordionFinish />} />
              <Route path="review" element={<AccordionReview />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* Refined · sticky preview, zoomed: the same copy of Flow B, with the ring cropped larger in the sticky stage. */}
            <Route path={REFINED_ZOOM_BASE} element={<FlowLayout base={REFINED_ZOOM_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="part/:n" element={<StudyStart />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<AccordionSetting />} />
              <Route path="stone" element={<AccordionStoneStickyZoom />} />
              <Route path="stone/recommendations" element={<AccordionStoneStickyZoom />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<AccordionFinish />} />
              <Route path="review" element={<AccordionReview />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* Refined · sticky preview, zoomed further with a centred "Preview: …" label. */}
            <Route path={REFINED_ZOOM_LG_BASE} element={<FlowLayout base={REFINED_ZOOM_LG_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="part/:n" element={<StudyStart />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp />} />
              <Route path="setting" element={<AccordionSetting />} />
              <Route path="stone" element={<AccordionStoneStickyZoomCentred />} />
              <Route path="stone/recommendations" element={<AccordionStoneStickyZoomCentred />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<AccordionFinish />} />
              <Route path="review" element={<AccordionReview />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            {/* Refined · PLP Filter & Sort in nav (Figma 10186:171810): the same copy of Flow B, with the engagement ring
                PLP's Filter & Sort swapped into the mobile bottom nav once the on-page row scrolls away. */}
            <Route path={REFINED_PLP_BASE} element={<FlowLayout base={REFINED_PLP_BASE} />}>
              <Route index element={<StoreHome />} />
              <Route path="part/:n" element={<StudyStart />} />
              <Route path="shop" element={<StoreHome />} />
              <Route path="engagement-rings" element={<EngagementRingPlp filterNav />} />
              <Route path="engagement-rings/:slug" element={<EngagementRingPlp filterNav />} />
              <Route path="setting" element={<AccordionSetting />} />
              <Route path="stone" element={<AccordionStone />} />
              <Route path="stone/recommendations" element={<AccordionRecommendations />} />
              <Route path="diamonds" element={<FlowDiamondsPlp />} />
              <Route path="diamond/:id" element={<FlowDiamondPdp />} />
              <Route path="finish" element={<AccordionFinish />} />
              <Route path="review" element={<AccordionReview />} />
              <Route path="added" element={<FlowAddedToBag />} />
            </Route>
            <Route path="/test-4/:variant?" element={<Test4 />} />
            <Route path="/test-4/:variant/review" element={<RingReviewB />} />
            <Route path="/test-4/:variant/added" element={<AddedToBag />} />
            {/* Older ?variant= links (before per-variant paths) keep working. */}
            <Route path="/test-2/recommendations" element={<Test2Recommendations />} />
            <Route path="/test-2/diamonds" element={<Test2DiamondsPlp />} />
            <Route path="/test-4/review" element={<RingReviewB />} />
            <Route path="/test-4/added" element={<AddedToBag />} />
            <Route path="*" element={<Blank />} />
          </Routes>
        </RingBuildProvider>
      </NotInTestProvider>
    </BrowserRouter>
  )
}
