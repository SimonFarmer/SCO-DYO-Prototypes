import { Link } from "react-router"
import { REFINED_PLP_BASE, REFINED_STICKY_BASE, REFINED_ZOOM_BASE, REFINED_ZOOM_LG_BASE } from "@/flow/flow-context"
import { useRingBuild } from "@/state/ring-build"

/**
 * DYO Prototypes Refined (/refined): design refinements tried on copies of the study flows, each under its own base
 * and build, so the study prototypes on the main index stay as tested. Linked from the main index.
 */
const PROTOTYPES = [
  {
    test: "Flow B: Accordion · Stone step",
    links: [
      {
        // The study's part 2 start: Timeless Solitaire in 14k white gold, round stone preview.
        label: "Compact sticky image preview (mobile)",
        to: `${REFINED_STICKY_BASE}/part/2`,
      },
      {
        // As above, with the ring zoomed in the same 200px stage (Figma 10207:189420).
        label: "Compact sticky image preview, zoomed (mobile)",
        to: `${REFINED_ZOOM_BASE}/part/2`,
      },
      {
        // Zoomed further (248px in 200px), with a shorter "Preview: …" label centred (Figma 10207:189424).
        label: "Compact sticky image preview, zoomed further with centred label (mobile)",
        to: `${REFINED_ZOOM_LG_BASE}/part/2`,
      },
    ],
  },
  {
    test: "Flow B: Accordion · Engagement Ring PLP",
    links: [
      {
        // The study's part 1 start (the homepage, then the PLP): Filter & Sort swaps into the bottom nav once the
        // on-page row scrolls away; scrolling up brings the navigation back (Figma 10186:171810).
        label: "Filter & Sort in the bottom nav (mobile)",
        to: `${REFINED_PLP_BASE}/part/1`,
      },
    ],
  },
]

/** Index of the refined prototypes (for the team, not shown to participants). */
export function RefinedHome() {
  // Opening a prototype from here starts a fresh build (clears choices from a previous run).
  const { resetAll } = useRingBuild()
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-margin py-16">
      <div className="flex flex-col gap-2">
        <Link to="/" className="type-label-xs text-muted-foreground underline">
          All DYO prototypes
        </Link>
        <h1 className="type-h3 text-primary">DYO Prototypes Refined</h1>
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
