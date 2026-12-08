import type { ColorGrade, Diamond } from "@/data/diamonds"
import { GEM_PHOTOS } from "@/data/stone-photos"
import { gradesFor, stockedRange, stonePhotos, toQuickviewDiamond, type LooseStone } from "@/data/stones"

/*
 * Fancy-color lab-grown diamonds (shaneco.com "Color Lab-Grown Diamonds": Blue, Green, Pink, Yellow), for the
 * finalised DYO build's Diamond PLP only. They sit beside the catalogue's white lab-grown stones (src/data/stones.ts),
 * never inside it, so the older tests' stone step, picks and counts don't change.
 *
 * Grading as Shane Co. lists them: "Color: Fancy Vivid Yellow", "Fancy Intense Pink"; clarity and cut on the
 * diamond scales; IGI certified. Prices follow the shaneco.com listings (Dec 2026): about $1,310 for a 1.00 ct VS2
 * Fancy Vivid Yellow oval, $1,520 for a 1.07 ct VS1 Fancy Intense Pink pear, $1,435 for a 1.15 ct VS2 Fancy Intense
 * Blue oval, rising a little faster than weight.
 *
 * Photos: the prototype has no fancy lab-grown photography, so each hue shows Shane Co.'s V360 photo of the nearest
 * sapphire (yellow, pink, ice blue, green) in the stone's shape: a stand-in to swap for real stone photos.
 */

export type FancyHue = "Blue" | "Green" | "Pink" | "Yellow"
export type FancyIntensity = "Fancy" | "Fancy Intense" | "Fancy Vivid"

/** The Diamond Color filter's swatches, in shaneco.com's order. White is the catalogue's D–M lab-grown stones. */
export const DIAMOND_COLORS = [
  { id: "Blue", swatch: "/images/gemstones/ice-blue-sapphire.png" },
  { id: "Green", swatch: "/images/gemstones/green-sapphire.png" },
  { id: "Pink", swatch: "/images/gemstones/pink-sapphire.png" },
  { id: "White", swatch: "/images/gemstones/white-sapphire.png" },
  { id: "Yellow", swatch: "/images/gemstones/yellow-sapphire.png" },
] as const
export type DiamondColorId = (typeof DIAMOND_COLORS)[number]["id"]
export const FANCY_HUES: FancyHue[] = ["Blue", "Green", "Pink", "Yellow"]

const HUE: Record<FancyHue, { gem: string; price: number; share: number }> = {
  Yellow: { gem: "yellow-sapphire", price: 1, share: 0.34 },
  Pink: { gem: "pink-sapphire", price: 1.12, share: 0.28 },
  Blue: { gem: "ice-blue-sapphire", price: 1.1, share: 0.22 },
  Green: { gem: "green-sapphire", price: 1.04, share: 0.16 },
}
const INTENSITY: [FancyIntensity, number][] = [
  ["Fancy", 0.82],
  ["Fancy Intense", 1],
  ["Fancy Vivid", 1.14],
]

export interface FancyLabStone extends LooseStone {
  type: "lab"
  hue: FancyHue
  intensity: FancyIntensity
}

/** mulberry32, as the catalogue's: the same stones on every load. */
function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SHAPE_WEIGHT: Record<string, number> = { oval: 0.24, round: 0.2, cushion: 0.18, pear: 0.14, emerald: 0.1, heart: 0.06, radiant: 0.04, marquise: 0.04 }
const TOTAL = 320

function generate(): FancyLabStone[] {
  const r = rng(90210)
  const out: FancyLabStone[] = []
  const clarity = stockedRange("lab", "clarity")
  const cut = stockedRange("lab", "cut")
  const grades = gradesFor("lab")
  for (const hue of FANCY_HUES) {
    const h = HUE[hue]
    // Only shapes there's a photo for in this hue.
    const shapes = Object.keys(SHAPE_WEIGHT).filter((s) => GEM_PHOTOS.has(`${h.gem}-${s}`))
    const weight = shapes.reduce((n, s) => n + SHAPE_WEIGHT[s], 0)
    for (const shape of shapes) {
      const count = Math.round((TOTAL * h.share * SHAPE_WEIGHT[shape]) / weight)
      for (let i = 0; i < count; i++) {
        // 0.50–3.00 ct, most stock around a carat.
        const carat = Math.round((0.5 + 2.5 * ((r() + r() + r()) / 3) ** 1.6) * 100) / 100
        const [intensity, im] = INTENSITY[Math.min(2, Math.floor(r() * 3))]
        const cl = clarity[0] + Math.floor(((r() + r()) / 2) * (clarity[1] - clarity[0] + 1))
        const cu = cut[0] + Math.floor(r() * (cut[1] - cut[0] + 1))
        const quality = grades.clarity[cl].m * grades.cut[cu].m
        const price = Math.round((1150 * carat ** 1.35 * h.price * im * quality * (0.94 + r() * 0.12)) / 5) * 5
        out.push({
          id: `lab-fancy-${hue.toLowerCase()}-${shape}-${i}`,
          type: "lab",
          shape,
          size: carat,
          carat,
          // Fancy colors sit outside the D–M scale; the index only keeps the type's shape (the grid reads `hue`).
          color: stockedRange("lab", "color")[1],
          clarity: cl,
          cut: cu,
          price,
          // A shade under the white stones, so Most Popular still leads with them when every color shows.
          popularity: r() * 0.8,
          hue,
          intensity,
        })
      }
    }
  }
  return out
}

export const FANCY_LAB_STONES: FancyLabStone[] = generate()

export const isFancy = (s: LooseStone): s is FancyLabStone => "hue" in s

/** "Fancy Vivid Yellow" */
export const fancyColor = (s: FancyLabStone) => `${s.intensity} ${s.hue}`

/** "1.00 ct Oval Lab-Grown Diamond", as the white stones (the color shows in the specs and the photo). */
const diamonds = new WeakMap<FancyLabStone, Diamond>()
export function fancyDiamond(s: FancyLabStone): Diamond {
  let d = diamonds.get(s)
  if (!d) {
    const photo = stonePhotos("gemstone", s.shape, HUE[s.hue].gem)
    d = { ...toQuickviewDiamond(s), color: fancyColor(s) as ColorGrade, image: photo?.faceUp ?? toQuickviewDiamond(s).image }
    diamonds.set(s, d)
  }
  return d
}

/** The 360° frame for a fancy stone (its stand-in photo's angled view). */
export const fancySpin = (s: FancyLabStone) => stonePhotos("gemstone", s.shape, HUE[s.hue].gem)?.spin ?? null

export const findFancy = (id: string | undefined) => (id ? FANCY_LAB_STONES.find((s) => s.id === id) : undefined)
