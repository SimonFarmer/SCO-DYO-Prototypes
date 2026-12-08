import { diamondLab, diamondOrigin, type Diamond } from "@/data/diamonds"

/*
 * Product copy for the finalised Diamond PDP: the two-line description under the price, and the Product Details
 * drawer's Overview and Specifications tabs. Written from the stone's own grades and measurements, as shaneco.com
 * words its loose diamonds, so every stone reads differently and the numbers match the page. Fancy-color lab-grown
 * stones ("Fancy Vivid Yellow") are described by their color, not the D–M scale.
 */

const isFancy = (d: Diamond) => /^Fancy/.test(d.color)

/** Shape character, in a sentence fragment: "Oval diamonds stretch the finger…" */
const SHAPE_LINE: Record<string, string> = {
  Round: "The round brilliant is cut with 57 facets for the most sparkle of any shape",
  Oval: "An oval elongates the finger and shows more surface than a round of the same weight",
  Pear: "A pear's single point and rounded end give a graceful, tapered look",
  Emerald: "Long step-cut facets give an emerald cut its clean, mirror-like flashes of light",
  Princess: "The princess cut's crisp square outline pairs brilliance with a modern edge",
  Cushion: "A cushion's soft square outline and large facets give it a romantic, vintage glow",
  Heart: "A heart is the most symbolic shape, cut to keep its two lobes even and balanced",
  Asscher: "The Asscher's square step cut creates a hall-of-mirrors effect through the table",
  Marquise: "A marquise's long, pointed outline makes it look larger than its carat weight",
  Radiant: "A radiant blends an emerald's clean lines with a round's brilliance",
}

const article = (word: string) => (/^[AEIOU]/i.test(word) || /^(8|11|18)/.test(word) ? "an" : "a")

/** The description: two sentences, the first two lines of which show under the price. */
export function diamondDescription(d: Diamond) {
  const origin = diamondOrigin(d).toLowerCase()
  const graded = isFancy(d)
    ? `graded ${d.color} with ${d.clarity} clarity`
    : `graded ${d.color} color and ${d.clarity} clarity`
  return `This ${d.carat.toFixed(2)} carat ${d.shape.toLowerCase()} ${origin} diamond is ${graded}, with ${article(d.cut)} ${d.cut} cut certified by the ${diamondLab(d)}. ${SHAPE_LINE[d.shape] ?? "Each shape has its own character"}, and at about ${d.lengthMm.toFixed(1)} mm across this stone is hand-selected by our buyers, sourced directly from our diamond partners and backed by our Lifetime Diamond Upgrade.`
}

/** Overview bullets (shaneco.com "Highlights"). */
export function diamondHighlights(d: Diamond) {
  return [
    `${diamondLab(d)} certified, with the grading report included`,
    d.lab ? "Lab-grown: chemically and optically identical to a natural diamond" : "Natural diamond, conflict-free and responsibly sourced",
    "Lifetime Diamond Upgrade: trade up toward a larger diamond at any time",
    "Free lifetime warranty, cleaning and inspections",
    "Free shipping and 30-day returns",
  ]
}

/** Deterministic extra grades (polish, symmetry, fluorescence) from the stone's serial, as the grading report lists. */
function reportGrades(d: Diamond) {
  const n = Number(d.serial.slice(-3)) || 0
  const top = ["Excellent", "Shane Classic"].includes(d.cut)
  return {
    polish: top || n % 3 ? "Excellent" : "Very Good",
    symmetry: top ? "Excellent" : n % 2 ? "Very Good" : "Excellent",
    fluorescence: d.lab ? "None" : ["None", "None", "Faint", "None", "Medium"][n % 5],
  }
}

/** Specifications tab: every grading-report fact, in shaneco.com's order. */
export function diamondSpecs(d: Diamond): { label: string; value: string }[] {
  const g = reportGrades(d)
  const depthMm = ((d.widthMm * d.depth) / 100).toFixed(2)
  return [
    { label: "Serial No.", value: d.serial },
    { label: "Shape", value: d.shape },
    { label: "Origin", value: diamondOrigin(d) },
    { label: "Carat Weight", value: `${d.carat.toFixed(2)} ct` },
    { label: isFancy(d) ? "Color" : "Color Grade", value: d.color },
    { label: "Clarity", value: d.clarity },
    { label: "Cut", value: d.cut },
    { label: "Polish", value: g.polish },
    { label: "Symmetry", value: g.symmetry },
    { label: "Fluorescence", value: g.fluorescence },
    { label: "Measurements", value: `${d.lengthMm.toFixed(2)} × ${d.widthMm.toFixed(2)} × ${depthMm} mm` },
    { label: "Length to Width Ratio", value: d.lwRatio.toFixed(2) },
    { label: "Table", value: `${d.table}%` },
    { label: "Depth", value: `${d.depth}%` },
    { label: "Girdle", value: d.girdle },
    { label: "Culet", value: d.culet },
    { label: "Certificate", value: `${diamondLab(d)} #${d.serial}` },
  ]
}
