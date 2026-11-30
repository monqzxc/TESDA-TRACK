import type { Region } from '../../api/queries.ts'
import type { CenterKind } from '../training/address.ts'
import { distanceKm, type Center, type Point } from '../training/centers.ts'
import type { Match } from '../finder/api.ts'

// The map-first finder's rules, as plain functions: the plan's nearest-first policy (Task 6) worked out in the
// browser from the data the API already serves. The values are provisional until the Product Owner signs off.

/** Within this distance a center counts as near, until the learner says how far they can go. */
export const NEAR_KM = 25
/**
 * "How far can you go?": Near me and Travel farther are each a radius; Relocate is no limit at all (every center,
 * and the outlook widens to other regions with more demand). Near me is the default before the learner answers.
 */
export const REACH_KM = { near: 10, farther: 50 } as const
export type Reach = keyof typeof REACH_KM | 'relocate'
/** The learner's own distance, typed under the answers: 1 to FAR_KM. */
export const CUSTOM_KM = { min: 1, max: 400 } as const
/** The answer a radius (and the relocate switch) stands for: within 10 km is near, anything wider is farther. */
export function reachOf(rangeKm: number, relocate: boolean): Reach {
  if (relocate) return 'relocate'
  return rangeKm <= REACH_KM.near ? 'near' : 'farther'
}
/** The range the page keeps to: the learner's km, or no limit (Infinity) while they would relocate. */
export const rangeOf = (rangeKm: number, relocate: boolean) => (relocate ? Infinity : rangeKm)
/** A typed distance as a whole km within CUSTOM_KM, or null when it isn't one. */
export function customKm(value: number): number | null {
  if (!Number.isFinite(value)) return null
  const km = Math.round(value)
  return km >= CUSTOM_KM.min && km <= CUSTOM_KM.max ? km : null
}
/**
 * Beyond this distance no travel time is shown: a trip that long is likely to need a ferry or a flight, which a
 * straight-line estimate by car can't say. (Makati to Baguio, 211 km, is a drive; to Cebu, 570 km, is not.)
 */
export const FAR_KM = 400
/** Speed by car for the first part of a trip, in town. */
const SPEED_KMH = 30
/** Road distance that is in town, at SPEED_KMH; the rest is on highways. */
const TOWN_ROAD_KM = 35
const HIGHWAY_SPEED_KMH = 60
const DETOUR_FACTOR = 1.4
/** A match scoring this or more is a strong match. */
const STRONG_SCORE = 60
/** A match scoring this or less is a weaker match, shown with a warning. */
const WEAK_SCORE = 35
/** At most this many qualifications are shown. */
export const MAX_QUALIFICATIONS = 5

/**
 * The matches the learner picked, in match order. With nothing picked, or only picks the search no longer matches
 * (a stale visit), every match: narrowing never leaves the page empty.
 */
export function narrowMatches(matches: readonly Match[], picked: readonly string[]): Match[] {
  const narrowed = matches.filter((match) => picked.includes(match.qualification.code))
  return narrowed.length ? narrowed : [...matches]
}

export type Strength = 'strong' | 'good' | 'weak'

/**
 * Minutes by car estimated from straight-line distance, or null when the center is too far to say. The first
 * TOWN_ROAD_KM of road are driven in town, the rest on highways.
 */
export function estimateMinutes(km: number | null): number | null {
  if (km === null || km > FAR_KM) return null
  return roadMinutes(km)
}

/**
 * The same estimate with no upper limit, for ranking only: a center too far for a time to be shown still ranks by
 * how long the trip would be.
 */
export function roadMinutes(km: number): number {
  const road = km * DETOUR_FACTOR
  const town = Math.min(road, TOWN_ROAD_KM)
  const hours = town / SPEED_KMH + (road - town) / HIGHWAY_SPEED_KMH
  return Math.max(1, Math.round(hours * 60))
}

export function strength(match: Pick<Match, 'score'>): Strength {
  if (match.score >= STRONG_SCORE) return 'strong'
  return match.score > WEAK_SCORE ? 'good' : 'weak'
}

/** One decimal place, as the trip line shows it. */
export const roundKm = (km: number) => Math.round(km * 10) / 10

// Phrases that say the learner wants to learn something new, so training comes first (the plan's learn_phrases).
const LEARN =
  /\b(gusto kong matuto|gustong matuto|matuto|mag-?aral|gusto kong maging|want to learn|want to become|learn how|how to|wants? to be)\b/i

/** Which group a search shows first: training for someone who wants to learn, otherwise assessment. */
export function firstKind(query: string): CenterKind {
  return LEARN.test(query) ? 'training' : 'assessment'
}

/**
 * Whether a center lists the qualification: a program for a training center; for an assessment center, a schedule or
 * the registry's accreditation to assess it (US-0012: accredited centers are listed even without a date).
 */
export function offers(center: Center, code: string): boolean {
  return center.kind === 'training'
    ? center.programs.some((program) => program.qualification.code === code)
    : center.accredited.includes(code) ||
        center.schedules.some((schedule) => schedule.qualification.code === code)
}

/** Whether one of the center's programs for the qualification has a scholarship open today (US-0019). */
export function hasScholarship(center: Center, code: string): boolean {
  return center.programs.some(
    (program) => program.qualification.code === code && program.scholarship_open,
  )
}

/** Whether any of a training center's programs listed here has a scholarship open today. */
export function anyScholarship(center: Center): boolean {
  return center.kind === 'training' && center.programs.some((program) => program.scholarship_open)
}

export interface QualificationCard {
  match: Match
  strength: Strength
  /** Nearest first, unmapped last; by name without a starting point. */
  centers: Center[]
  /** Centers within the learner's range. */
  near: number
}

const within = (center: Center, rangeKm: number) =>
  center.distanceKm !== null && center.distanceKm <= rangeKm

/**
 * The centers to list for the learner's range: those within it, or, when none is, all of them unchanged (the
 * nearest is then shown with a note that it's out of range). Order is kept.
 */
export function inRangeOr<T extends Center>(centers: readonly T[], rangeKm: number): T[] {
  const near = centers.filter((center) => within(center, rangeKm))
  return near.length ? near : [...centers]
}

/**
 * The centers the result counts should count (US-0014 AC3): with a place, those within the learner's range; a center
 * with no known distance can't be said to be near. Without a place, all of them.
 */
export function countedCenters<T extends Center>(
  centers: readonly T[],
  hasPlace: boolean,
  rangeKm: number,
): readonly T[] {
  return hasPlace ? centers.filter((center) => within(center, rangeKm)) : centers
}

/** For one kind, a card per matched qualification that some center of that kind lists. */
export function cardsFor(
  kind: CenterKind,
  matches: readonly Match[],
  centers: readonly Center[],
  rangeKm: number = NEAR_KM,
) {
  const cards: QualificationCard[] = []
  for (const match of matches) {
    const code = match.qualification.code
    const listed = centers.filter((center) => center.kind === kind && offers(center, code))
    if (!listed.length) continue
    cards.push({
      match,
      strength: strength(match),
      centers: listed,
      near: listed.filter((center) => within(center, rangeKm)).length,
    })
  }
  return cards
}

/** Whether a center of some kind lists a matched qualification, but none of that kind within range. */
export function anyOutOfRange(
  matches: readonly Match[],
  centers: readonly Center[],
  rangeKm: number,
): boolean {
  return (['training', 'assessment'] as const).some((kind) =>
    cardsFor(kind, matches, centers, rangeKm).some(
      (card) => card.near === 0 && card.centers.some((center) => center.distanceKm !== null),
    ),
  )
}

/**
 * A kind (training or assessment) for which no center lists any of the matches at all (QA-2026-11-18-E, US-0014 AC5):
 * a wider range can't help there, so the page suggests a related qualification and where to look instead.
 */
export function anyKindWithoutCenter(
  matches: readonly Match[],
  centers: readonly Center[],
  rangeKm: number,
) {
  return (
    matches.length > 0 &&
    (['training', 'assessment'] as const).some(
      (kind) => cardsFor(kind, matches, centers, rangeKm).length === 0,
    )
  )
}

export interface Related {
  qualification: { code: string; name: string }
  /** Its nearest center of the card's kind, within range. */
  center: Center
}

/** Every qualification a center lists, by code: its programs, its schedules, and the registry's accreditations. */
function listedAt(center: Center, names: ReadonlyMap<string, { name: string; sector: string }>) {
  const listed = new Map<string, { name: string; sector: string }>()
  for (const listing of [...center.programs, ...center.schedules]) {
    listed.set(listing.qualification.code, listing.qualification)
  }
  for (const code of center.accredited) {
    const known = names.get(code)
    if (known && !listed.has(code)) listed.set(code, known)
  }
  return listed
}

/**
 * A qualification's family: its name without its level or variant, so "Driving (Articulated Vehicle) NC III" and
 * "Driving NC II" are both "driving".
 */
export function qualificationFamily(name: string): string {
  return name
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\bNC\s*(?:I{1,3}|IV|[1-4])\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('en-US')
}

/**
 * For a qualification with no center of `kind` within range: a related one that has a center within range, with
 * its nearest such center. Related means, best first: another qualification the search matched (in match order),
 * then one of the same family (another level or variant: Driving NC II for Driving (Articulated Vehicle) NC III),
 * then one in the same sector. Within each, a center of the card's own kind comes first, then one of the other kind:
 * a Train card with no driving school near can still point to the assessment center for Driving NC II a few km away.
 * `nearby` are the centers within range with everything they list; `catalog` names and sectors the registry's
 * accreditations, which are codes only.
 */
export function relatedWithin({
  kind,
  match,
  matches,
  nearby,
  catalog,
  rangeKm,
  exclude,
}: {
  kind: CenterKind
  match: Match
  matches: readonly Match[]
  nearby: readonly Center[]
  catalog: readonly { code: string; name: string; sector: string }[]
  rangeKm: number
  /** Qualifications never to suggest: those already offered as chips beside the results. */
  exclude?: ReadonlySet<string>
}): Related | null {
  const own = match.qualification.code
  const family = qualificationFamily(match.qualification.name)
  const sector = match.qualification.sector
  const names = new Map(catalog.map((item) => [item.code, item]))
  const matched = new Map(matches.map((other, index) => [other.qualification.code, index] as const))
  const candidates = nearby
    .filter((center) => within(center, rangeKm))
    .sort((a, b) => (a.distanceKm as number) - (b.distanceKm as number))
  let best: { rank: readonly number[]; related: Related } | null = null
  for (const center of candidates) {
    const otherKind = center.kind === kind ? 0 : 1
    for (const [code, qualification] of listedAt(center, names)) {
      if (code === own || exclude?.has(code)) continue
      // Matched ones keep the search's order among themselves.
      const tier = matched.has(code)
        ? 0
        : family && qualificationFamily(qualification.name) === family
          ? 1
          : sector && qualification.sector === sector
            ? 2
            : null
      if (tier === null) continue
      const rank = [tier, otherKind, tier === 0 ? (matched.get(code) as number) : 0] as const
      // Candidates come nearest first, so the first of a rank is its nearest center.
      if (!best || compare(rank, best.rank) < 0) {
        best = { rank, related: { qualification: { code, name: qualification.name }, center } }
      }
    }
  }
  return best?.related ?? null
}

function compare(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}

/**
 * The region the point is in: where demand evidence is looked up. Region centers alone mislabel border towns
 * (Carranglan, Nueva Ecija sits nearer CAR's center than Region III's), so the region is that of the nearest training
 * center, which lies in a real region. Only without a center that names one is it the region whose center is nearest.
 */
export function nearestRegion(
  point: Point | null,
  regions: readonly Region[],
  centers: readonly Center[] = [],
): Region | null {
  if (!point || !regions.length) return null
  let nearest: { code: string; km: number } | null = null
  for (const center of centers) {
    if (!center.regionCode || center.latitude === null || center.longitude === null) continue
    const km = distanceKm(point, { latitude: center.latitude, longitude: center.longitude })
    if (!nearest || km < nearest.km) nearest = { code: center.regionCode, km }
  }
  const byCenter = nearest && regions.find((region) => region.code === nearest.code)
  if (byCenter) return byCenter
  return regions.reduce((best, region) =>
    distanceKm(point, region) < distanceKm(point, best) ? region : best,
  )
}

export interface FindJobsConfig {
  tsp_find_jobs_url?: string
  tsp_find_jobs_skill_param?: string
  tsp_find_jobs_area_param?: string
}

/**
 * TSP Find Jobs for the chosen skill and area (Card 5), or null when the deployment hasn't set the page. A skill or
 * area not chosen is left out, so with neither it is TSP's general Find Jobs page. Values are URL-encoded, and
 * anything already on the configured address is kept.
 */
export function findJobsUrl(
  config: FindJobsConfig | undefined,
  skill: string | null,
  area: string | null,
): string | null {
  const base = config?.tsp_find_jobs_url?.trim()
  if (!base) return null
  let url: URL
  try {
    url = new URL(base)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const params: [string | undefined, string | null][] = [
    [config?.tsp_find_jobs_skill_param || 'skill', skill],
    [config?.tsp_find_jobs_area_param || 'area', area],
  ]
  for (const [name, value] of params) {
    if (name && value?.trim()) url.searchParams.set(name, value.trim())
  }
  return url.href
}

// --- US-0004: the Skill Passport's skills and licenses as evidence for going straight to assessment ---------------

/** Words that name a kind of credential or a level, not a trade: they never count as evidence on their own. */
const NOT_A_TRADE = new Set([
  'license',
  'licence',
  'professional',
  'certificate',
  'certified',
  'services',
  'service',
  'operation',
  'operations',
  'level',
  'national',
  'with',
  'and',
  'the',
])

/** A word's stem, so Driving, Driver and Driver's meet, and Cooking meets Cookery. */
function stem(word: string): string {
  return word.replace(/['’]s$/, '').replace(/(ing|ers|er|ery|ry|s)$/, '')
}

function trades(text: string): Set<string> {
  return new Set(
    text
      .toLocaleLowerCase()
      .split(/[^\p{L}'’]+/u)
      .filter((word) => word.length >= 4 && !NOT_A_TRADE.has(word))
      .map(stem)
      .filter((word) => word.length >= 3),
  )
}

/**
 * The skills and licenses in the learner's Skill Passport that name the qualification's trade ("Driving" and "LTO
 * Professional Driver's License" for Driving NC II), in the passport's order. Any at all mean the learner may be
 * ready for assessment, so assessment centers come first. Self-declared skills suggest a route; they never establish
 * formal assessment eligibility, which the assessment center decides.
 */
export function readinessEvidence(
  passport: { skills: string[]; licenses?: string[] } | null | undefined,
  qualificationName: string,
): string[] {
  if (!passport) return []
  const wanted = trades(qualificationName.replace(/\bNC\s+[IV]+\b/gi, ''))
  return [...passport.skills, ...(passport.licenses ?? [])].filter((label) =>
    [...trades(label)].some((word) => wanted.has(word)),
  )
}

/** All of NCR is one province here, as the Skill Passport and the labor-market records write it. */
export const METRO_MANILA = 'Metro Manila'
const NCR_NAMES = new Set([
  'metro manila',
  'metropolitan manila',
  'ncr',
  'national capital region',
  'manila',
  'first district',
  'second district',
  'third district',
  'fourth district',
])

/** A province's name in the form two are compared in: no case, punctuation, brackets or "Province of". */
export function provinceKey(name: string): string {
  const key = name
    .toLowerCase()
    .replace(/\(.*$/, '')
    .replace(/[.\-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^province of /, '')
  return NCR_NAMES.has(key) ? 'metro manila' : key
}

export function sameProvince(a: string | null | undefined, b: string | null | undefined) {
  return Boolean(a && b && provinceKey(a) === provinceKey(b))
}
