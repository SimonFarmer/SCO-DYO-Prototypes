import { useEffect, useRef, useState, type PointerEvent } from "react"
import { ArrowsClockwiseIcon, HandSwipeRightIcon, XIcon } from "@phosphor-icons/react"

/**
 * The 360° view (Figma "360° View – Rotate Hint", 10306:59085). Play turns the stone on its own (a full turn in about
 * 13s) and shows how to move it: "Drag to rotate" with a mouse, "Swipe to rotate" on touch. The hint goes after the
 * first drag or 3 seconds, whichever is first; a drag (about 510px a turn) turns it by hand and pauses the spin.
 * Arrow keys turn it when it has focus. Face-up turntable from above: the photo turns in the frame.
 */
const AUTO_DEG_PER_S = 360 / 13
const DRAG_DEG_PER_PX = 360 / 510
export function Spin360({ src, alt, onStop }: { src: string; alt: string; onStop: () => void }) {
  const [angle, setAngle] = useState(0)
  const [hint, setHint] = useState(true)
  const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches
  useEffect(() => {
    const t = window.setTimeout(() => setHint(false), 3000)
    return () => window.clearTimeout(t)
  }, [])
  const drag = useRef<{ x: number; from: number } | null>(null)
  const auto = useRef(true)
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      if (auto.current) setAngle((a) => a + ((now - last) / 1000) * AUTO_DEG_PER_S)
      last = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, from: angle }
    auto.current = false
    setHint(false)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) setAngle(drag.current.from + (e.clientX - drag.current.x) * DRAG_DEG_PER_PX)
  }
  const up = () => {
    drag.current = null
  }
  return (
    <div
      role="img"
      aria-label={`${alt}, 360° view. ${touch ? "Swipe" : "Drag"} to rotate.`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
        e.preventDefault()
        auto.current = false
        setHint(false)
        setAngle((a) => a + (e.key === "ArrowRight" ? 15 : -15))
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
    >
      <img src={src} alt="" draggable={false} className="size-full object-cover" // Scaled by √2 so the turning square photo always covers the frame's corners.
        style={{ transform: `rotate(${angle}deg) scale(1.42)` }} />
      {hint && (
        <div className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-center animate-in fade-in">
          <span className="flex items-center gap-2 rounded-full bg-primary/85 px-4 py-2 type-label-xs text-primary-foreground">
            {touch ? <HandSwipeRightIcon className="size-5" /> : <ArrowsClockwiseIcon className="size-5" />}
            {touch ? "Swipe" : "Drag"} to rotate
          </span>
        </div>
      )}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onStop}
        className="absolute right-3 bottom-3 flex h-6 cursor-pointer items-center gap-2 bg-background/70 p-1 text-xxs leading-3 font-semibold tracking-[1px] text-primary uppercase"
      >
        <XIcon className="size-4" />
        Close 360°
      </button>
    </div>
  )
}
