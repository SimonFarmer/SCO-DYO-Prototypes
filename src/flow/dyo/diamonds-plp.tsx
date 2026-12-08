import { useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router"
import { DiamondGlpView } from "@/components/diamond/diamond-glp"
import { FilterSection } from "@/components/diamond/diamond-filters"
import type { AppliedChip, GlpCatalog } from "@/components/diamond/glp-catalog"
import { GLP_PAGE_SIZE, type DiamondListing, type GlpSort } from "@/components/diamond/use-diamond-listing"
import { DyoStepper } from "@/components/dyo/dyo-stepper"
import { useNotInTest } from "@/components/prototype/not-in-test"
import { Checkbox } from "@/components/ui/checkbox"
import { DIAMOND_COLORS, FANCY_HUES, FANCY_LAB_STONES, fancyDiamond, isFancy, type DiamondColorId, type FancyLabStone } from "@/data/fancy-lab"
import { filterStones, gradesFor, stoneTitle, toQuickviewDiamond, type LooseStone, type StoneTypeId } from "@/data/stones"
import type { Diamond } from "@/data/diamonds"
import { BackBar } from "@/flow/back-bar"
import { plpQueryKey, useFlow } from "@/flow/flow-context"
import { FLOW_ROUTES } from "@/flow/flow-paths"
import { CrumbBar, SORTERS, catalogFor, fromStoneFilters, shapeLabel, toStoneFilters, type PlpFilters } from "@/flow/stone/diamonds-plp"
import { useFlowStonePrefs } from "@/flow/stone/simulator"
import { useFlowSelectDiamond } from "@/flow/stone/use-flow-stone"
import { formatPrice } from "@/lib/format"
import { useRingBuild } from "@/state/ring-build"
import { DyoQuickview, type DyoJourney } from "./dyo-quickview"

/** The PLP's filters plus lab-grown Diamond Color (empty = every color). */
type Filters = PlpFilters & { hues: DiamondColorId[] }

const JOURNEYS: DyoJourney[] = ["loose", "diamond", "setting"]

/** Fancy stones on the PLP's filters: shape, price, carat, cut and clarity (the D–M color scale doesn't apply). */
function fancyMatches(s: FancyLabStone, f: Filters) {
  const shapes = f.shapes.map((x) => x.toLowerCase())
  const cuts = gradesFor("lab").cut.map((g) => g.label)
  return (
    (!f.hues.length || f.hues.includes(s.hue)) &&
    (!shapes.length || shapes.includes(s.shape)) &&
    s.price >= f.price[0] &&
    s.price <= f.price[1] &&
    s.carat >= f.carat[0] - 1e-9 &&
    s.carat <= f.carat[1] + 1e-9 &&
    (!f.cuts.length || f.cuts.some((c) => cuts.indexOf(c) === s.cut)) &&
    s.clarity >= f.clarity[0] &&
    s.clarity <= f.clarity[1]
  )
}

/** Natural: the catalogue's stones. Lab-grown: the white stones (D–M) and the fancy colors, by Diamond Color. */
function matching(f: Filters, type: StoneTypeId): LooseStone[] {
  const white = filterStones(toStoneFilters(f, type))
  if (type !== "lab") return white
  const wantsWhite = !f.hues.length || f.hues.includes("White")
  return [...(wantsWhite ? white : []), ...FANCY_LAB_STONES.filter((s) => fancyMatches(s, f))]
}

/** Filter state from the shared GLP controls, which don't know about Diamond Color. */
const withHues = (f: unknown): Filters => ({ ...(f as Filters), hues: (f as Filters).hues ?? [] })

const asDiamond = (s: LooseStone): Diamond => (isFancy(s) ? fancyDiamond(s) : toQuickviewDiamond(s))

/** "Diamond Color" (lab-grown): swatch checkboxes, after Carat and before What Matters Most (shaneco.com). */
function DiamondColorFilter({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  return (
    <FilterSection title={value.hues.length ? `Diamond Color (${value.hues.length})` : "Diamond Color"}>
      <div className="flex flex-col gap-2">
        {DIAMOND_COLORS.map((c) => {
          const on = value.hues.includes(c.id)
          return (
            <label key={c.id} htmlFor={`hue-${c.id}`} className="flex cursor-pointer items-center gap-3 py-1">
              <Checkbox
                id={`hue-${c.id}`}
                checked={on}
                onCheckedChange={(checked) => onChange({ ...value, hues: checked ? [...value.hues, c.id] : value.hues.filter((h) => h !== c.id) })}
              />
              <img src={c.swatch} alt="" className="size-5 rounded-full" />
              <span className="text-sm leading-none font-medium text-foreground">{c.id}</span>
            </label>
          )
        })}
      </div>
    </FilterSection>
  )
}

/**
 * Setting first: what the price range means for the ring, as Price Explained does on a stone (setting + stone =
 * ring total), under the Diamond Price fields.
 */
function RingTotalNote({ price }: { price: [number, number] }) {
  const { setting } = useRingBuild()
  const range = (lo: number, hi: number) => `${formatPrice(lo)} – ${formatPrice(hi)}`
  return (
    // Sits 16px under the price slider (the filter section's 12px gap plus the fields' 4px padding).
    <div className="flex flex-col gap-3">
      <p className="type-label-xs font-semibold text-muted-foreground">Price Explained</p>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="type-label-xs text-primary">Setting</span>
          <span className="truncate text-xs leading-4 text-muted-foreground">{setting.name}</span>
        </div>
        <span className="text-xs leading-4 font-semibold text-primary">{formatPrice(setting.price)}</span>
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="type-label-xs text-primary">Stone</span>
          <span className="text-xs leading-4 text-muted-foreground">Diamond price above</span>
        </div>
        <span className="text-right text-xs leading-4 font-semibold text-primary">{range(price[0], price[1])}</span>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
        <span className="text-sm leading-5 font-semibold text-primary">Ring Total:</span>
        <span className="text-right text-sm leading-5 font-semibold text-primary">{range(setting.price + price[0], setting.price + price[1])}</span>
      </div>
    </div>
  )
}

/**
 * Finalised DYO build · Diamond PLP (Figma SCO Drop 3b "Gemstone PLP" layout 10088:293841, notes 10088:286061). One
 * page, three journeys (`?journey=`):
 *   loose    the header's Diamonds: no steps; the Quickview adds the stone to a ring, a pendant or the bag
 *   diamond  Shop by Stone (start with the diamond): step 1; Select this Diamond goes on to the settings in its shape
 *   setting  from the stone step (start with the setting): step 2, a ring-total breakdown under the price, and
 *            Select this Diamond goes on to Finishing Touches
 * Lab-grown adds the Diamond Color filter (white and four fancy colors); `?color=fancy` opens on the fancy colors
 * (the megamenu's Color Lab-Grown Diamonds).
 */
export function DyoDiamondsPlp() {
  const navigate = useNavigate()
  const flow = useFlow()
  const notInTest = useNotInTest()
  const selectDiamond = useFlowSelectDiamond()
  const { chosen, start, setStart, setSettingChosen } = useRingBuild()
  const [params] = useSearchParams()
  const { filters: preset, href } = useFlowStonePrefs()

  const asked = params.get("journey") as DyoJourney | null
  const journey: DyoJourney = asked && JOURNEYS.includes(asked) ? asked : chosen.setting ? "setting" : start === "stone" ? "diamond" : "loose"
  const pendant = params.get("product") === "pendant"
  // The build follows the journey: starting with the diamond puts the stone first; with the setting, it's chosen.
  // Writes only when the build differs (the setters change identity with every build update).
  useEffect(() => {
    // A start-with-the-diamond link begins a new ring: no setting yet, the stone first.
    if (journey === "diamond" && asked === "diamond" && chosen.setting) setSettingChosen(false)
    if (journey === "diamond" && start !== "stone") setStart("stone")
    if (journey === "setting" && !chosen.setting) {
      if (start !== "setting") setStart("setting")
      setSettingChosen(true)
    }
  }, [journey, asked, chosen.setting, start, setStart, setSettingChosen])

  const from = params.get("from") === "recs" ? "recs" : params.get("from") === "nav" || journey !== "setting" ? "nav" : "prefs"
  const back = useMemo(
    () => ({
      label: from === "recs" ? "Back to your recommendations" : "Back to stone preferences",
      onClick: () => navigate(href(from === "recs" ? "recommendations" : "preferences")),
      inBar: true,
    }),
    [from, navigate, href],
  )

  const startType = (params.get("type") as StoneTypeId | null) ?? preset.type
  const [type, setType] = useState<StoneTypeId>(startType === "gemstone" ? "natural" : startType)
  const blank = (t: StoneTypeId): Filters => ({ ...(catalogFor(t, back, () => {}).noFilters as PlpFilters), hues: [] })
  const [state, setState] = useState(() => {
    const none = blank(type)
    const shape = params.get("shape")
    const fromNav = from === "nav"
    const filters: Filters = fromNav
      ? { ...none, shapes: shape ? [shapeLabel(shape)] : [] }
      : { ...fromStoneFilters(preset, none), hues: [] }
    if (params.get("color") === "fancy" && type === "lab") filters.hues = [...FANCY_HUES]
    return { filters, sort: "popular" as GlpSort, page: 1 }
  })
  const [quickview, setQuickview] = useState<LooseStone | null>(null)

  const switchType = (next: StoneTypeId) => {
    if (next === "gemstone") return notInTest("Gemstones")
    setType(next)
    setState((s) => ({ ...s, page: 1, filters: { ...blank(next), shapes: s.filters.shapes } }))
  }

  const base = catalogFor(type, back, switchType)
  const lab = type === "lab"
  const catalog: GlpCatalog = {
    ...base,
    hideInStore: true,
    hero: { ...base.hero, eyebrow: journey === "loose" ? null : undefined },
    noFilters: blank(type),
    chips: (raw) => {
      const f = raw as Filters
      const hueChips: AppliedChip[] = (f.hues ?? []).map((h) => ({ label: h, clear: (s) => ({ ...s, hues: (s as Filters).hues.filter((x) => x !== h) }) as Filters }))
      return [...base.chips(raw), ...hueChips]
    },
    afterSize: lab ? (value, onChange) => <DiamondColorFilter value={value as Filters} onChange={onChange} /> : undefined,
    hideColorGrade: (raw) => {
      const hues = (raw as Filters).hues ?? []
      return lab && hues.length > 0 && !hues.includes("White")
    },
    priceNote: journey === "setting" ? (value) => <RingTotalNote price={value.price} /> : undefined,
  }

  const stones = useMemo(() => matching(state.filters, type).sort(SORTERS[state.sort]), [state.filters, state.sort, type])
  const byId = useMemo(() => new Map(stones.map((s) => [s.id, s])), [stones])
  const results = useMemo(() => stones.map(asDiamond), [stones])
  const pageCount = Math.max(1, Math.ceil(results.length / GLP_PAGE_SIZE))
  const page = Math.min(state.page, pageCount)

  const listing: DiamondListing = {
    filters: state.filters,
    sort: state.sort,
    page,
    pageCount,
    results,
    pageItems: results.slice((page - 1) * GLP_PAGE_SIZE, page * GLP_PAGE_SIZE),
    activeCount: catalog.chips(state.filters).length,
    setFilters: (filters) => setState((s) => ({ ...s, filters: withHues(filters), page: 1 })),
    setSort: (sort) => setState((s) => ({ ...s, sort, page: 1 })),
    setPage: (p) => setState((s) => ({ ...s, page: p })),
    clearAll: () => setState((s) => ({ ...s, filters: blank(type), page: 1 })),
    countFor: (f) => matching(withHues(f), type).length,
  }

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  // Remembered for the Diamond PDP's "Diamonds" crumb.
  const { search } = useLocation()
  useEffect(() => {
    if (!flow) return
    try {
      sessionStorage.setItem(plpQueryKey(flow.base), search)
    } catch {
      /* storage unavailable */
    }
  }, [search, flow])

  const toPdp = (d: Diamond, section = "") => {
    setQuickview(null)
    navigate(flow ? flow.path(`${FLOW_ROUTES.diamond(d.id)}?from=plp&journey=${journey}${section}`) : FLOW_ROUTES.diamond(d.id))
    if (!section) window.scrollTo({ top: 0 })
  }
  const select = (d: Diamond) => {
    setQuickview(null)
    if (journey === "diamond" && pendant) return notInTest("Pendant settings")
    selectDiamond(d)
  }

  const stepper =
    journey === "loose" ? null : journey === "diamond" ? (
      <DyoStepper current={1} start="stone" mobileLabel="Stone" showTotal={false} mobileTone="plp" contained alignToHero />
    ) : (
      <DyoStepper current={2} mobileLabel="Stone" showTotal={false} mobileTone="plp" contained alignToHero />
    )

  return (
    <div data-journey={journey}>
      <DiamondGlpView
        listing={listing}
        catalog={catalog}
        stepper={stepper}
        tileTitle={(d) => {
          const s = byId.get(d.id)
          return s ? stoneTitle(s) : d.id
        }}
        onOpen={(d) => setQuickview(byId.get(d.id) ?? null)}
        stickyBar={from === "nav" ? flow?.config.crumbs && <CrumbBar /> : <BackBar label={back.label} onBack={back.onClick} />}
      />
      <DyoQuickview
        diamond={quickview && asDiamond(quickview)}
        journey={journey}
        title={quickview ? stoneTitle(quickview) : undefined}
        onClose={() => setQuickview(null)}
        onSelect={select}
        onAddToRing={select}
        onFullDetails={(d) => toPdp(d)}
        onFourCs={(d) => toPdp(d, "&section=four-cs")}
      />
    </div>
  )
}
