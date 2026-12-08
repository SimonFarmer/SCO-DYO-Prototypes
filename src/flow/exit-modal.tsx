import { HeartStraightIcon, XIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

/**
 * "Navigating away will lose customization!" (Figma SCO Drop 3b – Customizer 8045:124097, 412×240):
 * Cancel stays, OK leaves and drops the build, Save & Navigate Away keeps the ring in the Wish List.
 */
export function FlowExitModal({
  open,
  onCancel,
  onLeave,
  onSaveAndLeave,
  final = false,
}: {
  open: boolean
  onCancel: () => void
  onLeave: () => void
  onSaveAndLeave: () => void
  /**
   * Finalised flows (Figma "Navigating away modal", 10321:120228): a rule under the title, OK first then Cancel, and
   * "Save customization" as a link under them.
   */
  final?: boolean
}) {
  if (final)
    return (
      <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
        <DialogContent showCloseButton={false} className="gap-4 rounded-none bg-background p-6 ring-0 md:max-w-108">
          <div className="flex items-start gap-4 border-b border-border-subtle pb-4">
            <DialogTitle className="flex-1 font-heading text-2xl leading-8 font-medium text-primary">Navigating away will lose customization!</DialogTitle>
            <button type="button" onClick={onCancel} aria-label="Close" className="flex cursor-pointer items-center justify-center p-1 text-primary">
              <XIcon className="size-5" />
            </button>
          </div>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={onLeave}>
              OK
            </Button>
            <Button variant="outline" className="flex-1" onClick={onCancel}>
              Cancel
            </Button>
          </div>
          <Button variant="link" className="h-auto gap-1 self-center px-0 py-1" onClick={onSaveAndLeave}>
            <HeartStraightIcon />
            Save customization
          </Button>
        </DialogContent>
      </Dialog>
    )
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      {/* Figma: 24px padding, 32px between the title row and the buttons, square corners. */}
      <DialogContent showCloseButton={false} className="gap-8 rounded-none bg-background p-6 ring-0 md:max-w-103">
        <div className="flex items-start gap-4">
          <DialogTitle className="flex-1 font-heading text-3xl leading-10 font-semibold tracking-[-0.025em] text-primary">
            Navigating away will lose customization!
          </DialogTitle>
          <button type="button" onClick={onCancel} aria-label="Close" className="flex cursor-pointer items-center justify-center p-3 text-primary">
            <XIcon className="size-4" />
          </button>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 border-input" onClick={onCancel}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={onLeave}>
              OK
            </Button>
          </div>
          <Button variant="outline" className="w-full border-input" onClick={onSaveAndLeave}>
            <HeartStraightIcon />
            Save &amp; Navigate Away
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
