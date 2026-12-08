import { Link } from "react-router"
import { useRingBuild } from "@/state/ring-build"
import { SETTING_PDP_VARIANTS } from "./test-1/variants"

/** The full-flow study's four tasks (Lucid "Full-flow test plan for Nov 30"); each link starts its task afresh. */
const STUDY_PARTS = ["Part 1: Choose a Setting", "Part 2: Preview a Stone and Pick from Recommendations", "Part 3: Browse All Diamonds", "Part 4: Personalize and Finish your Ring"]

const PROTOTYPES = [
  {
    // Finalised flows (Figma "DESIGNS" pages): both step interfaces end to end, each with its own build.
    test: "Finalised DYO Flow · Step by Step (stepper)",
    links: [
      { label: "Start on the homepage", to: "/final" },
      { label: "Start on the engagement ring PLP", to: "/final/engagement-rings" },
      { label: "Start with a diamond (Shop by Stone)", to: "/final/diamonds?journey=diamond" },
    ],
  },
  {
    test: "Finalised DYO Flow · Accordion",
    links: [
      { label: "Start on the homepage", to: "/final-accordion" },
      { label: "Start on the engagement ring PLP", to: "/final-accordion/engagement-rings" },
      { label: "Start with a diamond (Shop by Stone)", to: "/final-accordion/diamonds?journey=diamond" },
    ],
  },
  {
    // Finalised build (after the tests): its own base and build. Each link opens the Diamond PLP in one journey.
    test: "Finalised DYO · Diamond PLP",
    links: [
      { label: "Loose diamond shopping (no steps; Add to Ring, Pendant or Bag)", to: "/dyo/diamonds?journey=loose" },
      { label: "Start with a diamond (step 1 · Select a Diamond)", to: "/dyo/diamonds?journey=diamond" },
      { label: "Start with a setting (step 2 · Select a Diamond, ring-total price breakdown)", to: "/dyo/diamonds?journey=setting" },
      { label: "Color Lab-Grown Diamonds (megamenu link: lab-grown, fancy colors)", to: "/dyo/diamonds?type=lab&color=fancy&journey=diamond&from=nav" },
      { label: "Homepage (header Diamonds = loose; Engagement Rings › Shop by Stone = start with a diamond)", to: "/dyo/shop" },
      { label: "Diamond PDP · start with a setting (Price Explained, Select → Finishing Touches)", to: "/dyo/diamond/natural-round-3795?journey=setting" },
      { label: "Diamond PDP · start with a diamond (step 1, Select → settings)", to: "/dyo/diamond/natural-oval-814?journey=diamond" },
      { label: "Diamond PDP · loose (Add to Ring / Pendant / Bag)", to: "/dyo/diamond/natural-round-3795?journey=loose" },
      { label: "Diamond PDP · fancy-color lab-grown", to: "/dyo/diamond/lab-fancy-yellow-oval-0?journey=diamond" },
    ],
  },
  {
    test: "Full-Flow Study · Flow A: Step by Step",
    links: STUDY_PARTS.map((label, i) => ({ label, to: `/study/a/part/${i + 1}` })),
  },
  {
    test: "Full-Flow Study · Flow B: Accordion",
    links: STUDY_PARTS.map((label, i) => ({ label, to: `/study/b/part/${i + 1}` })),
  },
  {
    test: "Full DYO Flow · Step by Step",
    links: [
      { label: "Start on the homepage", to: "/flow?t1=b&t2=b&t31=b&t32=a&t4=b&crumbs=on" },
      { label: "Start without breadcrumbs", to: "/flow?t1=b&t2=b&t31=b&t32=a&t4=b&crumbs=off" },
    ],
  },
  {
    test: "Full DYO Flow · Accordion",
    links: [
      { label: "Start on the homepage", to: "/flow-accordion?t2=b&t31=b&t32=a&crumbs=on" },
      { label: "Start without breadcrumbs", to: "/flow-accordion?t2=b&t31=b&t32=a&crumbs=off" },
    ],
  },
  {
    test: "Engagement Ring PLP · DYO entry point",
    links: [
      { label: "Homepage: navigation entry point (start here)", to: "/shop" },
      { label: "PLP: all engagement rings (DYO step 1) · A: shape illustrations", to: "/engagement-rings?variant=A" },
      { label: "PLP: all engagement rings (DYO step 1) · B: shape product images", to: "/engagement-rings?variant=B" },
      { label: "PLP: Level 3 landing (Classic)", to: "/engagement-rings/classic" },
      { label: "PLP: Shop by Budget preset (under $1,000)", to: "/engagement-rings?price=under-1000" },
      { label: "PLP: Ready to Ship", to: "/engagement-rings/ready-to-ship" },
      { label: "GLP: Natural Diamonds (DYO step 2) · tile opens Quickview", to: "/natural-diamonds" },
    ],
  },
  {
    test: "Test 1 · Settings PDP Gallery & Details",
    links: [
      // 2 galleries × 3 details placements, listed gallery by gallery (A, B, C keep their launch URLs).
      ...(["A", "B", "D", "E", "F", "C", "G"] as const).map((id) => ({
        label: `Variant ${id}: ${SETTING_PDP_VARIANTS[id].name}`,
        to: `/test-1/${id.toLowerCase()}`,
      })),
    ],
  },
  {
    test: "Test 3.1 · Stone Details: Quickview vs PDP",
    links: [
      { label: "Variant A: GLP tile opens the full Diamond PDP", to: "/test-3-quickview/a" },
      { label: "Variant B: GLP tile opens the Quickview (Full Details → PDP)", to: "/test-3-quickview/b" },
    ],
  },
  {
    test: "Test 3.2 · Stone Details: spec layout on the Diamond PDP",
    links: [
      { label: "Variant A: horizontal spec tiles", to: "/test-3-specs/a" },
      { label: "Variant B: vertical spec table", to: "/test-3-specs/b" },
    ],
  },
  {
    test: "Test 2 · Stone Preferences & Recommendations",
    links: [
      { label: "Variant A: carat first (size → ring price range)", to: "/test-2/a" },
      { label: "Variant B: budget first (budget → sizes in stock)", to: "/test-2/b" },
      { label: "Variant C: size + budget (size priced inside your budget)", to: "/test-2/c" },
    ],
  },
  {
    test: "Test 4 · Ring Personalization as a Separate Step",
    links: [
      { label: "Variant A: options on Ring Review", to: "/test-4/a" },
      { label: "Variant B: separate Finishing Touches step", to: "/test-4/b" },
    ],
  },
]

/** Unknown URLs: an empty page, so a participant who edits the URL doesn't land on another variant. */
export function Blank() {
  return <main className="min-h-svh bg-background" />
}

/** Index of prototypes (for the team, not shown to participants). */
export function Home() {
  // Opening a prototype from here starts a fresh build (clears choices from a previous run).
  const { resetAll } = useRingBuild()
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-margin py-16">
      <div className="flex flex-col gap-2">
        <h1 className="type-h3 text-primary">DYO prototypes</h1>
        <Link to="/refined" className="text-sm leading-5 font-medium text-primary underline">
          DYO Prototypes Refined →
        </Link>
      </div>
      {PROTOTYPES.map((p) => (
        <section key={p.test} className="flex flex-col gap-3">
          <h2 className="type-label-xs text-muted-foreground">{p.test}</h2>
          <ul className="flex flex-col gap-2">
            {p.links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} onClick={resetAll} className="text-sm leading-5 font-medium text-primary underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
