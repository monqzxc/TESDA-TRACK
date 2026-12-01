import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Dialog, DialogTrigger, Heading, Popover } from 'react-aria-components'
import { cx } from '../lib/style.ts'

/** Pointer resting this long on the "i" opens the card; leaving it (or the card) this long closes it. */
const OPEN_DELAY_MS = 150
const CLOSE_DELAY_MS = 220

const tones = {
  training: { ink: 'text-blue', card: 'border-blue/35 bg-tint', bar: 'border-blue' },
  assessment: { ink: 'text-teal', card: 'border-teal/40 bg-good-bg', bar: 'border-teal' },
} as const

/**
 * A small "i" whose card opens on hover (a desktop reader just points at it) and on press or Enter (a keyboard or a
 * touch screen). Unlike InfoPopover's amber disclaimers, it is in the tone of the card it sits on, and it stays open
 * while the pointer is on it, so a link inside can be followed. `label` names the button; `title` heads the card.
 */
export function HoverInfo({
  label,
  title,
  tone,
  children,
}: {
  label: string
  title: string
  tone: keyof typeof tones
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const later = (next: boolean, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), ms)
  }
  const stay = () => clearTimeout(timer.current)
  useEffect(() => () => clearTimeout(timer.current), [])
  const { ink, card, bar } = tones[tone]
  return (
    <DialogTrigger
      isOpen={open}
      onOpenChange={(next) => {
        stay()
        setOpen(next)
      }}
    >
      <Button
        aria-label={label}
        onHoverStart={() => later(true, OPEN_DELAY_MS)}
        onHoverEnd={() => later(false, CLOSE_DELAY_MS)}
        className={cx(
          'inline-grid size-6 flex-none cursor-pointer appearance-none place-items-center rounded-full border-0 bg-transparent p-0 align-middle transition-opacity outline-none data-focus-visible:outline-3 data-focus-visible:outline-offset-1 data-focus-visible:outline-focus data-hovered:opacity-75',
          ink,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          width="0.95rem"
          height="0.95rem"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <path
            d="M12 11v5.5M12 7.6v.4"
            className="stroke-surface"
            fill="none"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </svg>
      </Button>
      {/* Non-modal, so the page under it keeps its hover and the pointer can move between the "i" and the card. Opens
          beside the "i" (over the map on a desktop), flipping below it where there is no room. */}
      <Popover
        isNonModal
        placement="end top"
        offset={14}
        className={cx(
          'w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-12 border shadow-[0_14px_36px_-6px_rgb(var(--track-shadow-rgb)/0.45)] outline-none',
          card,
        )}
      >
        <Dialog
          onPointerEnter={stay}
          onPointerLeave={() => later(false, CLOSE_DELAY_MS)}
          className={cx('flex flex-col gap-2 border-l-4 py-3.5 pr-4 pl-4 outline-none', bar)}
        >
          <Heading slot="title" className="m-0 text-14 leading-[1.35] font-bold text-navy">
            {title}
          </Heading>
          {children}
        </Dialog>
      </Popover>
    </DialogTrigger>
  )
}
