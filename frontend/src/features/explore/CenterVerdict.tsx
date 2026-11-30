import { useEffect, useMemo, useState } from 'react'
import { Icon } from '../../components/Icon.tsx'
import type { IconName } from '../../components/icons.ts'
import { useCopy } from '../../i18n/copy.ts'
import { prefersReducedMotion } from '../../lib/motion.ts'
import { cx } from '../../lib/style.ts'
import type { Center } from '../training/centers.ts'
import { travelTime } from '../training/format.ts'
import { useRoutesDrawn } from '../training/routeDraw.ts'
import { roundKm } from './explore.ts'
import { centerVerdict, type VerdictSource, type VerdictTier } from './verdict.ts'

/** How long to wait for a route that never draws (slow, or failed) before the verdict shows anyway. */
const ROUTE_WAIT_MS = 6000

/**
 * Whether the route to the center has finished drawing, so the verdict arrives with it rather than before it. True at
 * once when there is no route to wait for, or for a learner who asked for less motion.
 */
function useRouteArrived(id: string, wait: boolean): boolean {
  const drawn = useRoutesDrawn((state) => state.count)
  const [since, setSince] = useState({ id, wait, count: drawn })
  const current = since.id === id && since.wait === wait
  // During render, so a verdict for the last center never flashes on the next one.
  if (!current) setSince({ id, wait, count: drawn })
  const waiting = wait && !prefersReducedMotion() && drawn <= (current ? since.count : drawn)
  const [late, setLate] = useState<string | null>(null)
  useEffect(() => {
    if (!waiting) return
    const timer = window.setTimeout(() => setLate(id), ROUTE_WAIT_MS)
    return () => window.clearTimeout(timer)
  }, [waiting, id])
  return !waiting || late === id
}

// Each tier in its own color: the list's amber "Recommended" for the best, green for a strong pick, blue for a fair
// one, and a quiet neutral for a longer path. Ink stays dark on every tint so the italic copy reads.
const tone: Record<VerdictTier, { box: string; badge: string; ink: string; icon: IconName }> = {
  best: {
    box: 'border-[#f1c76b] bg-warn-bg',
    badge: 'bg-[#b45309] text-white',
    ink: 'text-[#7a4a05]',
    icon: 'star',
  },
  good: {
    box: 'border-good-fill/35 bg-good-bg',
    badge: 'bg-good-fill text-white',
    ink: 'text-good-ink',
    icon: 'thumbUp',
  },
  fair: {
    box: 'border-pill-border bg-tint',
    badge: 'bg-blue text-white',
    ink: 'text-blue',
    icon: 'check',
  },
  far: {
    box: 'border-border bg-soft',
    badge: 'bg-navy text-white',
    ink: 'text-navy',
    icon: 'compass',
  },
}

/**
 * "We recommend this center!": how good a pick the opened center is for the learner, and why, in a few warm
 * sentences. It waits for the route to finish drawing; with no search to weigh it against, it says nothing.
 */
export function CenterVerdict({
  center,
  code,
  source,
  qualifications,
  waitForRoute,
  compact = false,
}: {
  center: Center
  /** The qualification it was opened for; from the map, none (the one in focus). */
  code: string | null
  source: VerdictSource | undefined
  /** The qualifications the center lists, for their names. */
  qualifications: readonly { code: string; name: string }[]
  /** A route to it is drawing (or about to): the verdict shows once it arrives. */
  waitForRoute: boolean
  /** The skills list's preview, in its smaller type. */
  compact?: boolean
}) {
  const en = useCopy()
  const copy = en.explore.verdict
  const ranked = en.explore.ranked
  const verdict = useMemo(
    () => (source ? centerVerdict(center, code, source) : null),
    [center, code, source],
  )
  const arrived = useRouteArrived(center.id, waitForRoute)
  if (!verdict || !arrived || !source) return null

  const range = source.rangeKm
  const ranged = Number.isFinite(range)
  const km = center.distanceKm
  const trip = [
    ...(km !== null ? [ranked.km(roundKm(km))] : []),
    ...(verdict.minutes !== null ? [ranked.about(travelTime(verdict.minutes))] : []),
  ].join(', ')
  const name =
    qualifications.find((qualification) => qualification.code === verdict.code)?.name ??
    (verdict.code === source.focusCode ? source.focusName : null)
  const region = center.region || center.regionCode || ''

  const sentences = [
    copy.lead[verdict.tier],
    ...(verdict.trip === 'nearest'
      ? [copy.trip.nearest[center.kind](trip)]
      : verdict.trip === 'inRange'
        ? [ranged ? copy.trip.inRange(trip, range) : copy.trip.near(trip)]
        : verdict.trip === 'outside'
          ? [copy.trip.outside(trip, range)]
          : []),
    ...(name ? [verdict.fits ? copy.fits(name) : copy.missing(name)] : []),
    ...(verdict.fits && verdict.demand && region ? [copy.demand(region)] : []),
    ...(verdict.fits && verdict.scholarship ? [copy.scholarship] : []),
    ...(verdict.fits && verdict.openSchedule ? [copy.schedule] : []),
    ...(verdict.fits && verdict.ready ? [copy.ready] : []),
    ...(verdict.unconfirmed ? [copy.check] : []),
    // "Inc." ends the sentence on its own period.
    ...(verdict.alternative
      ? [copy.alternative(verdict.alternative.name.trim().replace(/\.$/, ''))]
      : []),
  ]
  const [lead, ...rest] = sentences
  const look = tone[verdict.tier]

  return (
    <section
      role="status"
      aria-label={copy.label}
      data-testid="center-verdict"
      data-tier={verdict.tier}
      className={cx(
        'flex flex-col gap-1.5 rounded-12 border shadow-[0_4px_12px_-8px_rgb(var(--track-shadow-rgb)/0.35)] motion-safe:animate-rise',
        compact ? 'p-2.5' : 'p-3',
        look.box,
      )}
    >
      <p className="m-0 flex items-center gap-1.5">
        <span
          className={cx(
            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold not-italic',
            compact ? 'text-11' : 'text-12',
            look.badge,
          )}
        >
          <Icon name={look.icon} />
          {copy.tiers[verdict.tier]}
        </span>
      </p>
      <p
        className={cx(
          'm-0 leading-[1.55] text-pretty text-ink italic',
          compact ? 'text-12' : 'text-13',
        )}
      >
        <strong className={cx('font-bold', look.ink)}>{lead}</strong> {rest.join(' ')}
      </p>
    </section>
  )
}
