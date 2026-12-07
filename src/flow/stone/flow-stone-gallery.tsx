import { useEffect, useMemo, useState } from "react"
import { ImageGalleryOverlay } from "@/components/pdp/image-gallery-overlay"
import { SettingGallery, ThumbnailGallery } from "@/components/pdp/setting-gallery"
import type { StoneGalleryMode } from "@/components/stones/stone-step-gallery"
import { Badge } from "@/components/ui/badge"
import { FINISHING_GALLERY, REVIEW_GALLERY } from "@/data/dyo"
import type { GalleryMedia } from "@/data/products"
import { formatSize, sizeScale, stonePhotos, stoneShape } from "@/data/stones"
import { MobileGalleryBar } from "@/flow/mobile-gallery-bar"
import { ellaPreview } from "@/flow/ring-images"
import { useIsDesktop } from "@/lib/hooks"
import { cn } from "@/lib/utils"
import { useRingBuild } from "@/state/ring-build"


/**
 * Full DYO flow · stone step gallery. A copy of the shared StoneStepGallery (components/stones), which renders
 * Test 2's Timeless Solitaire, so the flow previews the ring actually being built: Ella Cathedral in the chosen
 * metal (shaneco.com serves the same "Preview with" render for any setting item), then the stone photos as in
 * Test 2 (keep in sync). Natural diamonds only.
 */
export function FlowStoneGallery({
  shape,
  size,
  previewNote,
  mode = "preview",
  compact = false,
  zoom,
}: {
  shape: string
  size: number
  previewNote?: string
  mode?: StoneGalleryMode
  /**
   * DYO Prototypes Refined (Figma 10207:188212), preview mode: on phones the preview starts as the full square, then
   * sticks under the header and shrinks on scroll to a compact 200px stage, so the sticky preview bar isn't needed.
   * Desktop is unchanged.
   */
  compact?: boolean
  /**
   * With `compact`, phones: the ring zoomed in the same 200px stage, cropped by it. "md": Figma 10207:189420 (232px in
   * 200px). "lg": Figma 10207:189424 (248px in 200px), with the shorter "Preview: …" label centred.
   */
  zoom?: "md" | "lg"
}) {
  const { setting } = useRingBuild()
  const scale = sizeScale("natural")
  const shown = formatSize(size, scale.unit)
  const label = stoneShape(shape).label
  const previewLabel = `Previewing: ${label} ∙ ${shown}${previewNote ? `, ${previewNote}` : ""}`
  const shortLabel = `Preview: ${label} ∙ ${shown}${previewNote ? `, ${previewNote}` : ""}`

  const media = useMemo<GalleryMedia[]>(() => {
    const hero: GalleryMedia = {
      kind: "image",
      src: ellaPreview(setting.article, shape, size),
      alt: `${setting.name} in ${setting.metal.toLowerCase()}, previewed with a ${shown} ${label.toLowerCase()} diamond`,
    }
    // As Test 2 (synced with Lewis's real-stock gallery): the chosen stone's 360° spin frame and face-up photo,
    // labelled with it, then the carat size guide and the two proportion diagrams (examples for now).
    const noun = `${shown} ${label.toLowerCase()} diamond`
    const photos = stonePhotos("natural", shape)
    const stone: GalleryMedia[] = photos
      ? [
          { kind: "video", src: photos.spin, alt: `360° view of the ${noun}`, badge: `${label} ∙ ${shown}` },
          { kind: "image", src: photos.faceUp, alt: `The ${noun}, face up`, badge: `${label} ∙ ${shown}` },
        ]
      : []
    const sizeGuide = FINISHING_GALLERY.tiles[3]
    return [
      hero,
      ...stone,
      { kind: "size-guide", src: sizeGuide.src, alt: sizeGuide.alt },
      { kind: "image", src: REVIEW_GALLERY[4].src, alt: REVIEW_GALLERY[4].alt },
      { kind: "image", src: REVIEW_GALLERY[5].src, alt: REVIEW_GALLERY[5].alt },
    ]
  }, [setting.article, setting.name, setting.metal, shape, size, shown, label])

  // Warm every size so dragging the size handle swaps the hero without a blank frame.
  useEffect(() => {
    for (let v = scale.min; v <= scale.max + 1e-9; v += scale.step) {
      const img = new Image()
      img.src = ellaPreview(setting.article, shape, v)
    }
  }, [setting.article, shape, scale.min, scale.max, scale.step])

  const isDesktop = useIsDesktop()

  if (compact && mode === "preview") return <PreviewStage hero={media[0]} label={previewLabel} mobileLabel={zoom === "lg" ? shortLabel : undefined} compact zoom={zoom} />

  const gallery =
    mode === "preview" ? (
      <PreviewStage hero={media[0]} label={previewLabel} />
    ) : isDesktop ? (
      <SettingGallery media={media} previewLabel={previewLabel} />
    ) : (
      <ThumbnailGallery key={media[0].src} media={media} />
    )
  // Phones: the sticky preview bar once the gallery has scrolled away.
  return (
    <MobileGalleryBar image={media[0].src} imageAlt={media[0].alt} title={setting.name} specs={[setting.metal, previewLabel]}>
      {gallery}
    </MobileGalleryBar>
  )
}

function PreviewStage({
  hero,
  label,
  mobileLabel,
  compact = false,
  zoom,
}: {
  hero: GalleryMedia
  label: string
  /** Phones: a different label, centred (Figma 10207:189424). */
  mobileLabel?: string
  compact?: boolean
  zoom?: "md" | "lg"
}) {
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState(0)
  // Compact: the page frame makes the stage sticky (AccordionFrame `stickyGallery`).
  return (
    <div className="bg-secondary">
      <button
        type="button"
        onClick={() => {
          setSession((n) => n + 1)
          setOpen(true)
        }}
        aria-label={`Enlarge: ${hero.alt}`}
        className={cn(
          "relative block aspect-square w-full cursor-zoom-in overflow-clip outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:max-h-[calc(100svh-var(--header-offset)-var(--spacing)*4)]",
          // Figma 10207:188212: the full square, shrinking on scroll to a 200px stage (AccordionFrame sets --stage-h).
          compact && "max-lg:aspect-auto max-lg:h-[var(--stage-h,100vw)]",
        )}
      >
        <img
          src={hero.src}
          alt={hero.alt}
          className={cn(
            "absolute inset-0 size-full object-contain",
            // The zoom builds up as the stage shrinks (--stage-p 0 → 1), reaching the Figma crop when compact.
            compact && zoom === "md" && "max-lg:scale-[calc(1+0.16*var(--stage-p,0))]",
            compact &&
              zoom === "lg" &&
              "max-lg:translate-y-[calc(var(--spacing)*-1*var(--stage-p,0))] max-lg:scale-[calc(1+0.24*var(--stage-p,0))]",
          )}
        />
        {mobileLabel ? (
          // Phones: plain Label/XS semibold text, no badge fill (Figma 10207:189424).
          <Badge className="absolute bottom-2 left-4 max-lg:bottom-1 max-lg:left-1/2 max-lg:-translate-x-1/2 max-lg:bg-transparent max-lg:text-popover-foreground">
            <span className="lg:hidden">{mobileLabel}</span>
            <span className="max-lg:hidden">{label}</span>
          </Badge>
        ) : (
          <Badge className="absolute bottom-2 left-4">{label}</Badge>
        )}
      </button>
      <ImageGalleryOverlay key={session} media={[hero]} open={open} onOpenChange={setOpen} startIndex={0} />
    </div>
  )
}
