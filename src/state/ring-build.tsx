import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { useLocation } from "react-router"
import {
  CROWNS,
  DEFAULT_RING_SIZE,
  crownHolds,
  ENGRAVING,
  SETTING,
  STONE,
  STUDY_BANDS,
  WEDDING_BANDS,
  type Crown,
  type EngravingStyle,
  type Stone,
  type WeddingBand,
} from "@/data/dyo"
import { flowMetalFor, flowSettingFor } from "@/data/flow-settings"
import { METALS, galleryFor, type MetalId } from "@/data/products"

export interface Engraving {
  text: string
  styleId: string
}

interface BuildState {
  ringSize: string | null
  engraving: Engraving | null
  crownId: string | null
  /** Matching wedding band (Test 4 · B) and the band's own engraving. */
  bandId: string | null
  bandEngraving: Engraving | null
  /** Stone chosen in the Stone step (Test 3). Falls back to the pre-chosen STONE. */
  stone: Stone | null
  /** Full flow only: the PLP design picked (see flowSettingFor; none = Ella Cathedral). */
  settingId?: string | null
  /** Full flow only: metal picked on the Setting PDP. */
  settingMetal?: MetalId | null
  /** Full flow only: center-stone shape the shopper came in with (Engagement Rings › Shop by Shape). */
  shape?: string | null
  /**
   * Full flow only: the step order. "stone" once the setting is removed with a stone already chosen:
   * the stone becomes step 1 and the setting step 2 (none = setting first).
   */
  start?: "setting" | "stone" | null
  /**
   * Full flow only: the setting step is done ("Select this Setting"), so the stepper shows it as chosen even from
   * an earlier page. Cleared by the stepper's Remove. Missing (older sessions): taken as done once a stone is picked.
   */
  settingChosen?: boolean | null
}

export interface LineItem {
  kind: "setting" | "stone" | "crown" | "engraving" | "band" | "band-engraving"
  price: number
}

interface RingBuild extends BuildState {
  setting: typeof SETTING
  stone: Stone
  /** A stone has been picked (otherwise `stone` is the pre-chosen fallback). */
  hasStone: boolean
  /** Full flow: which steps hold a choice, whatever page the shopper is on (the stepper's done steps). */
  chosen: { setting: boolean; stone: boolean; finishing: boolean }
  /** Full flow: mark the setting step done or not (see `settingChosen`). */
  setSettingChosen: (chosen: boolean) => void
  crown: Crown | null
  engravingStyle: EngravingStyle | null
  band: WeddingBand | null
  bandEngravingStyle: EngravingStyle | null
  lineItems: LineItem[]
  total: number
  setRingSize: (size: string) => void
  setEngraving: (engraving: Engraving | null) => void
  setCrownId: (id: string | null) => void
  /** Removing the band also removes its engraving. */
  setBandId: (id: string | null) => void
  setBandEngraving: (engraving: Engraving | null) => void
  setStone: (stone: Stone) => void
  /** Full flow: the setting clicked on the PLP, in the card's metal. */
  setSetting: (settingId: string, metal: MetalId) => void
  /** Full flow: the Setting PDP's metal (changes the setting price in the stepper and totals). */
  setSettingMetal: (metal: MetalId) => void
  /** Full flow: preferred center-stone shape, carried from the entry point to the PDP preview and stone step. */
  setShape: (shape: string | null) => void
  /** Full flow: the step order (see `start`). */
  setStart: (start: "setting" | "stone") => void
  /** Full flow: drop the chosen stone (and the stone-first order it set), e.g. for a setting in another shape. */
  clearStone: () => void
  reset: () => void
  /** Clears every build (used when launching a prototype from the index). */
  resetAll: () => void
}

/**
 * A and B are Test 4's variants; T3 is Test 3's own build, so a stone picked there never shows up in Test 4.
 * FLOW is the full DYO flow (/flow), kept apart from every unmoderated test.
 */
type BuildKey = "A" | "B" | "T3" | "FLOW" | "FLOWA" | "STUDYA" | "STUDYB" | "REFINEDSTICKY" | "REFINEDZOOM" | "REFINEDZOOMLG" | "REFINEDPLP" | "DYO" | "FINALS" | "FINALA"

/**
 * Starting state per build, following the Figma frames:
 * A (Ring Review) shows size 6.5 preselected; B (Finishing Touches) starts with no size.
 */
const INITIAL: Record<BuildKey, BuildState> = {
  A: { ringSize: DEFAULT_RING_SIZE, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null },
  B: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null },
  T3: { ringSize: DEFAULT_RING_SIZE, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null },
  FLOW: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  /** The accordion steps flow (/flow-accordion): its own build, apart from /flow. */
  FLOWA: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  /** The full-flow study's two flows (/study/a, /study/b): their own builds, set up by each task's entry link. */
  STUDYA: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  STUDYB: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  /** DYO Prototypes Refined · sticky preview (/refined/sticky-preview, a copy of /study/b): its own build. */
  REFINEDSTICKY: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  /** DYO Prototypes Refined · sticky preview, zoomed (/refined/sticky-preview-zoom): its own build. */
  REFINEDZOOM: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  /** DYO Prototypes Refined · zoomed further, centred label (/refined/sticky-preview-zoom-centred): its own build. */
  REFINEDZOOMLG: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  REFINEDPLP: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  /** The finalised DYO build (/dyo): its own build, apart from the tests and studies. */
  DYO: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  /** The finalised flows (/final step-by-step, /final-accordion): a build each. */
  FINALS: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
  FINALA: { ringSize: null, engraving: null, crownId: null, bandId: null, bandEngraving: null, stone: null, settingId: null, settingMetal: null, shape: null, start: null, settingChosen: null },
}

const BUILD_KEYS = Object.keys(INITIAL) as BuildKey[]

/** The flow's setting (the one picked on the PLP) in the chosen metal, in the shape the stepper and review expect. */
function flowSetting(settingId: string | null | undefined, metal: MetalId | null | undefined): typeof SETTING {
  const setting = flowSettingFor(settingId)
  const chosen = flowMetalFor(setting, metal)
  const variant = setting.variants.find((v) => v.metal === chosen) ?? setting.variants[0]
  return {
    id: setting.id,
    name: setting.name,
    article: variant.articleNo,
    price: variant.price,
    metal: METALS[variant.metal].label,
    image: galleryFor(setting, variant.metal)[0]?.src ?? SETTING.image,
  }
}

/**
 * Which build the current URL uses. Variants live in the path (/test-4/b, /test-4/b/review);
 * older ?variant=B links still resolve to B.
 */
function buildKeyFor(pathname: string, search: string): BuildKey {
  if (/^\/study\/a(\/|$)/.test(pathname)) return "STUDYA"
  if (/^\/study\/b(\/|$)/.test(pathname)) return "STUDYB"
  if (/^\/refined\/sticky-preview(\/|$)/.test(pathname)) return "REFINEDSTICKY"
  if (/^\/refined\/sticky-preview-zoom(\/|$)/.test(pathname)) return "REFINEDZOOM"
  if (/^\/refined\/sticky-preview-zoom-centred(\/|$)/.test(pathname)) return "REFINEDZOOMLG"
  if (/^\/refined\/plp-filter-nav(\/|$)/.test(pathname)) return "REFINEDPLP"
  if (/^\/flow-accordion(\/|$)/.test(pathname)) return "FLOWA"
  if (/^\/dyo(\/|$)/.test(pathname)) return "DYO"
  if (/^\/final-accordion(\/|$)/.test(pathname)) return "FINALA"
  if (/^\/final(\/|$)/.test(pathname)) return "FINALS"
  if (/^\/flow(\/|$)/.test(pathname)) return "FLOW"
  if (/^\/test-3/.test(pathname)) return "T3"
  const fromPath = pathname.match(/^\/test-4\/([ab])(?:\/|$)/i)?.[1]
  const variant = (fromPath ?? new URLSearchParams(search).get("variant"))?.toUpperCase()
  return variant === "B" ? "B" : "A"
}

const storageKey = (key: BuildKey) => `dyo-ring-build-${key}`

function load(key: BuildKey): BuildState {
  try {
    const raw = sessionStorage.getItem(storageKey(key))
    return raw ? { ...INITIAL[key], ...JSON.parse(raw) } : INITIAL[key]
  } catch {
    return INITIAL[key]
  }
}

const RingBuildContext = createContext<RingBuild | null>(null)

/**
 * The ring being built: setting + stone (pre-chosen unless picked in the Stone step) plus finishing touches.
 * Each variant keeps its own build (see buildKeyFor), so switching variants never leaks choices.
 */
export function RingBuildProvider({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation()
  const key = buildKeyFor(pathname, search)
  const [builds, setBuilds] = useState<Record<BuildKey, BuildState>>(
    () => Object.fromEntries(BUILD_KEYS.map((k) => [k, load(k)])) as Record<BuildKey, BuildState>,
  )
  const state = builds[key]

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey(key), JSON.stringify(state))
    } catch {
      /* storage unavailable: state still works in memory */
    }
  }, [key, state])

  const value = useMemo<RingBuild>(() => {
    const update = (patch: Partial<BuildState>) => setBuilds((b) => ({ ...b, [key]: { ...b[key], ...patch } }))
    const stone = state.stone ?? STONE
    const isFlow = key === "FLOW" || key === "FLOWA" || key === "STUDYA" || key === "STUDYB" || key === "REFINEDSTICKY" || key === "REFINEDZOOM" || key === "REFINEDZOOMLG" || key === "REFINEDPLP" || key === "DYO" || key === "FINALS" || key === "FINALA"
    const pickedCrown = CROWNS.find((c) => c.id === state.crownId) ?? null
    // Full flows: the crown is sized to the shopper's own stone.
    const crown = pickedCrown && isFlow ? { ...pickedCrown, holds: crownHolds(stone) } : pickedCrown
    const styleOf = (e: Engraving | null) => (e ? (ENGRAVING.styles.find((s) => s.id === e.styleId) ?? null) : null)
    const engravingStyle = styleOf(state.engraving)
    const setting = isFlow ? flowSetting(state.settingId, state.settingMetal) : SETTING
    const pickedBand = [...WEDDING_BANDS, ...STUDY_BANDS].find((b) => b.id === state.bandId) ?? null
    // Full flows: the band is matched to the engagement ring's metal (as the band sheet says).
    const band = pickedBand && isFlow ? { ...pickedBand, metal: setting.metal } : pickedBand
    const bandEngraving = band ? state.bandEngraving : null
    const lineItems: LineItem[] = [
      { kind: "setting", price: setting.price },
      { kind: "stone", price: stone.price },
      ...(crown ? [{ kind: "crown" as const, price: crown.price }] : []),
      ...(state.engraving ? [{ kind: "engraving" as const, price: ENGRAVING.price }] : []),
      ...(band ? [{ kind: "band" as const, price: band.price }] : []),
      ...(bandEngraving ? [{ kind: "band-engraving" as const, price: ENGRAVING.price }] : []),
    ]
    return {
      ...state,
      setting,
      stone,
      hasStone: state.stone != null,
      chosen: (() => {
        const settingDone = state.settingChosen ?? state.stone != null
        const stoneDone = state.stone != null
        // Step 3 counts once the ring has its size (its one required choice) on top of a setting and a stone.
        return { setting: settingDone, stone: stoneDone, finishing: settingDone && stoneDone && state.ringSize != null }
      })(),
      setSettingChosen: (settingChosen) => update({ settingChosen }),
      crown,
      engravingStyle,
      bandEngraving,
      band,
      bandEngravingStyle: styleOf(bandEngraving),
      lineItems,
      total: lineItems.reduce((sum, item) => sum + item.price, 0),
      setRingSize: (ringSize) => update({ ringSize }),
      setEngraving: (engraving) => update({ engraving }),
      setCrownId: (crownId) => update({ crownId }),
      setBandId: (bandId) => update(bandId ? { bandId } : { bandId: null, bandEngraving: null }),
      setBandEngraving: (bandEngraving) => update({ bandEngraving }),
      setStone: (stone) => update({ stone }),
      setSetting: (settingId, settingMetal) => update({ settingId, settingMetal }),
      setSettingMetal: (settingMetal) => update({ settingMetal }),
      setShape: (shape) => update({ shape }),
      setStart: (start) => update({ start }),
      clearStone: () => update({ stone: null, start: null }),
      reset: () => update(INITIAL[key]),
      resetAll: () => setBuilds(INITIAL),
    }
  }, [key, state])

  return <RingBuildContext.Provider value={value}>{children}</RingBuildContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRingBuild() {
  const ctx = useContext(RingBuildContext)
  if (!ctx) throw new Error("useRingBuild must be used inside RingBuildProvider")
  return ctx
}
