import type { Center } from '../training/centers.ts'
import { estimateMinutes, offers } from './explore.ts'
import { rankCenters, type RankedCenter } from './recommend.ts'

// After a center opens (and its route has drawn), a short card says how good a pick it is for the learner and why:
// not only the shortest trip, but whether it offers what they asked for, demand for it, a scholarship, an open
// assessment schedule. Worked out in the browser from the same ranking as the list beside the map.

/** How good a pick the center is: the best of its kind, near the top, in range, or a longer or weaker path. */
export type VerdictTier = 'best' | 'good' | 'fair' | 'far'

export interface Verdict {
  tier: VerdictTier
  /** The trip, against the other centers of its kind offering the qualification; null when there is no distance. */
  trip: 'nearest' | 'inRange' | 'outside' | null
  /** It lists the qualification the learner is looking at. */
  fits: boolean
  /** The qualification the verdict is about. */
  code: string
  demand: boolean
  scholarship: boolean
  ready: boolean
  /** An assessment center with an open schedule that has seats. */
  openSchedule: boolean
  /** Its service details still need confirming. */
  unconfirmed: boolean
  minutes: number | null
  /** The best of its kind for the qualification, when that is another center. */
  alternative: Center | null
}

/** What the page knows that the verdict is worked out from (ExplorePage, from useExplore). */
export interface VerdictSource {
  /** The ranking for the qualification in focus, as the list shows it. */
  ranked: readonly RankedCenter[]
  focusCode: string | null
  focusName: string | null
  /** Every center, with distances: ranked here when the center was opened for another qualification. */
  centers: readonly Center[]
  rangeKm: number
  /** The learner searched: without a goal there is nothing to weigh a center against. */
  searched: boolean
}

/** How many of the best of a kind count as a strong pick, after the first. */
const GOOD_PLACES = 2
/** Enough to find the center among every one of its kind. */
const ALL = 200

export function centerVerdict(
  center: Center,
  openedFor: string | null,
  source: VerdictSource,
): Verdict | null {
  const code = openedFor ?? source.focusCode
  if (!source.searched || !code) return null
  // The list's own ranking when it is about this qualification; otherwise the same ranking, for this one.
  const ranked =
    code === source.focusCode
      ? source.ranked
      : rankCenters({
          supply: source.centers.filter((other) => offers(other, code)),
          code,
          rangeKm: source.rangeKm,
          limit: ALL,
        })
  const sameKind = ranked.filter((item) => item.center.kind === center.kind)
  const index = sameKind.findIndex((item) => item.center.id === center.id)
  const item = index === -1 ? undefined : sameKind[index]
  const fits = offers(center, code)
  const km = center.distanceKm
  const outside = item?.reason === 'outside' || (km !== null && km > source.rangeKm)
  const nearestKm = Math.min(
    ...sameKind.flatMap((other) =>
      other.center.distanceKm === null ? [] : [other.center.distanceKm],
    ),
  )
  const trip = km === null ? null : outside ? 'outside' : km <= nearestKm ? 'nearest' : 'inRange'
  const tier: VerdictTier =
    !fits || outside
      ? 'far'
      : km === null
        ? 'good'
        : index === 0
          ? 'best'
          : index !== -1 && index <= GOOD_PLACES
            ? 'good'
            : 'fair'
  const top = sameKind[0]?.center
  return {
    tier,
    trip,
    fits,
    code,
    demand: item?.demand ?? false,
    scholarship: item?.scholarship ?? false,
    ready: item?.ready ?? false,
    openSchedule: item?.assessment?.schedule === 'open',
    unconfirmed: item?.reason === 'unconfirmed',
    minutes: item?.minutes ?? estimateMinutes(km),
    alternative: tier !== 'best' && top && top.id !== center.id ? top : null,
  }
}
