import {
  DiamondIcon,
  HeartIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  ShoppingBagIcon,
  UserCircleIcon,
  type Icon,
} from "@phosphor-icons/react"
import { useEffect, useRef, useState } from "react"
import { isFinalBase, useFlow, useMenuNavigation, useSiteNavigate } from "@/flow/flow-context"
import { useNotInTest } from "@/components/prototype/not-in-test"
import { MegaMenu } from "@/components/site/mega-menu"
import { useStickyOnIntent } from "@/components/site/use-sticky-on-intent"
import { useIsDesktop } from "@/lib/hooks"
import { cn, PAGE_MAX } from "@/lib/utils"

import { GLP_PATH, NAV_LEVEL_1, PLP_PATH, STORE } from "@/data/plp"

function Logo({ withTagline = false }: { withTagline?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-2">
      <img src="/images/logo.svg" alt="Shane Co." className="h-10 w-auto" />
      {withTagline && <img src="/images/tagline.svg" alt="Your friend & jeweler" className="h-2 w-auto" />}
    </span>
  )
}

function UtilityLink({ icon: IconCmp, label, count = 0 }: { icon: Icon; label: string; count?: number }) {
  const notInTest = useNotInTest()
  return (
    <button
      type="button"
      onClick={() => notInTest(label)}
      aria-label={count ? `${label}, ${count} item${count === 1 ? "" : "s"}` : undefined}
      className="flex cursor-pointer items-center gap-2 text-xxs leading-3 font-semibold text-primary"
    >
      <span className="relative">
        <IconCmp className="size-5" weight="light" />
        <CountBadge count={count} />
      </span>
      {label}
    </button>
  )
}

/** Item count on the Bag icon (full flows: the end screen, once the ring is added), hidden at 0. */
export function CountBadge({ count }: { count: number }) {
  if (!count) return null
  return (
    <span
      aria-hidden
      className="absolute -top-1.5 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-xxs leading-none font-semibold text-primary-foreground"
    >
      {count}
    </span>
  )
}

/**
 * Global site header. Sticky on intent: hides on scroll down, returns on scroll up.
 * In the tests it's inert. With `navigation` (the PLP entry point), Engagement Rings opens the
 * desktop mega menu on hover and goes to the PLP on click; on mobile, navigation lives in MobileBottomNav.
 */
export function SiteHeader({
  navigation = false,
  mobileHidden = false,
  contained = true,
  staticOnPhones = false,
}: {
  navigation?: boolean
  /** Cap the header's contents at the page max width (1680px); the bar itself stays full width. */
  contained?: boolean
  /** Hide the mobile logo bar (the homepage overlays its own logo on the hero). */
  mobileHidden?: boolean
  /**
   * Phones: the header isn't sticky and doesn't come back on scroll up; it scrolls away with the page (DYO Prototypes
   * Refined, where the sticky image preview takes the top of the screen). Desktop keeps sticky-on-intent.
   */
  staticOnPhones?: boolean
}) {
  const notInTest = useNotInTest()
  const siteNavigate = useSiteNavigate()
  const ref = useRef<HTMLElement>(null)
  const isDesktop = useIsDesktop()
  const sticky = !staticOnPhones || isDesktop
  const visible = useStickyOnIntent(ref, sticky)
  const [menuOpen, setMenuOpen] = useState(false)
  // Prototype-only: in the full flows the logo returns to the index of prototypes (through the exit guard).
  // In the standalone tests it shows the not-in-test notice, so participants can't reach the list of every test.
  // Full-flow study parts 2–4: the logo, like the menu, is site navigation, so it says it isn't part of the task.
  const flow = useFlow()
  const menuOn = useMenuNavigation()
  const toIndex = !flow ? () => notInTest("The homepage") : menuOn ? () => siteNavigate("/") : () => notInTest("The homepage", "task")
  const closeTimer = useRef<number | undefined>(undefined)
  // Full-flow study parts 2–4: the menu is shown but doesn't open or navigate (not part of the task).
  const menuLocked = navigation && !menuOn
  const nav = navigation && !menuLocked

  const openMenu = () => {
    window.clearTimeout(closeTimer.current)
    setMenuOpen(true)
  }
  // A short delay so moving the pointer from the nav item into the panel doesn't flicker it closed.
  const closeMenu = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setMenuOpen(false), 150)
  }
  useEffect(() => () => window.clearTimeout(closeTimer.current), [])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])
  // The menu closes when the header slides away.
  if (!visible && menuOpen) setMenuOpen(false)
  return (
    <>
    <header
      ref={ref}
      data-visible={visible}
      className={cn(
        "top-0 z-40 border-b border-border-subtle bg-background transition-transform duration-300 ease-out lg:border-b-0",
        sticky ? "sticky" : "relative",
        mobileHidden && "max-lg:hidden",
        !visible && "-translate-y-full",
      )}
    >
      {/* Mobile: logo + tagline, as on the non-DYO mobile PDP */}
      <div className="flex h-22 items-center justify-center lg:hidden">
        <button type="button" onClick={toIndex} aria-label="Shane Co." className="cursor-pointer">
          <Logo withTagline />
        </button>
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        <div className={cn("relative flex h-22 items-center justify-between px-margin", contained && PAGE_MAX)}>
          <div className="flex items-center gap-6">
            <UtilityLink icon={MagnifyingGlassIcon} label="Search" />
            <UtilityLink icon={DiamondIcon} label="Care" />
            <UtilityLink icon={MapPinIcon} label={STORE.name} />
          </div>
          <button
            type="button"
            onClick={toIndex}
            aria-label="Shane Co."
            className="absolute left-1/2 -translate-x-1/2 cursor-pointer"
          >
            <Logo />
          </button>
          <div className="flex items-center gap-6">
            <UtilityLink icon={UserCircleIcon} label="Sign In" />
            <UtilityLink icon={HeartIcon} label="Wishlist" />
            <UtilityLink icon={ShoppingBagIcon} label="Bag" count={flow?.bagCount} />
          </div>
        </div>
        <div className="relative" onMouseLeave={nav ? closeMenu : undefined}>
          <nav className="flex h-8 items-start justify-center gap-5">
            {NAV_LEVEL_1.map((item) => {
              const live = nav && item === "Engagement Rings"
              return (
                <button
                  key={item}
                  type="button"
                  aria-expanded={live ? menuOpen : undefined}
                  aria-haspopup={live ? "true" : undefined}
                  onMouseEnter={live ? openMenu : nav ? closeMenu : undefined}
                  onFocus={live ? openMenu : undefined}
                  onClick={() => {
                    if (menuLocked) return notInTest("Site navigation", "task")
                    // Finalised build: Diamonds is loose diamond shopping (the Diamond PLP with no DYO steps).
                    if (isFinalBase(flow?.base) && item === "Diamonds") {
                      setMenuOpen(false)
                      return siteNavigate(`${GLP_PATH}?journey=loose`)
                    }
                    if (!live) return notInTest(navigation ? item : "Site navigation")
                    setMenuOpen(false)
                    siteNavigate(PLP_PATH)
                  }}
                  className={cn(
                    "relative h-full cursor-pointer type-label-s text-primary",
                    live && menuOpen && "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary",
                  )}
                >
                  {item}
                </button>
              )
            })}
          </nav>
          {menuOpen && (
            <div onMouseEnter={openMenu}>
              <MegaMenu onClose={() => setMenuOpen(false)} />
            </div>
          )}
        </div>
      </div>
    </header>
    {/* Dims the page under the open mega menu (Figma active nav). */}
    {menuOpen && (
      <div
        aria-hidden
        onMouseEnter={closeMenu}
        className="fixed inset-0 z-30 hidden bg-black/40 animate-in fade-in lg:block"
      />
    )}
    </>
  )
}
