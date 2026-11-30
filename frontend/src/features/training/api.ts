import { queryOptions } from '@tanstack/react-query'
import { api } from '../../api/client.ts'
import type { ApiError } from '../../api/errors.ts'
import { unwrap } from '../../api/errors.ts'
import type { components } from '../../api/schema.d.ts'
import { isShowable, philippineDay } from './centers.ts'
import type { AssessmentSite, Center, Point, Program, Provider, Schedule } from './centers.ts'
import type { DeliveryMode } from './address.ts'

// Training & Assessment's requests (classic/training_view.py _sites, _listings, _fit and _routes). Cache times
// follow its st.cache_data TTLs: sites 5 minutes, listings 2.

export type Ranking = components['schemas']['TrainingRanking']
export type Directions = components['schemas']['Directions']
export type RoadRoute = components['schemas']['RoadRoute']
export type FlightEstimate = components['schemas']['FlightEstimate']
export type TravelRoute = Directions['routes'][number]
export type TravelMode = TravelRoute['mode']
export type Application = components['schemas']['AssessmentApplicationPublic']
export type ClientConfig = components['schemas']['ClientConfig']

const MINUTE = 60_000
/** The largest page the listing endpoints return, and how many pages are read at most. */
const PAGE_SIZE = 100
const MAX_PAGES = 10

/**
 * Where to look: the learner's own location (already rounded to about 100 m), and how far around it, or every
 * distance (null). The API leaves its query strings with a location out of its logs.
 */
export interface Nearby extends Point {
  radiusKm: number | null
}

/**
 * The API is asked a little wider than the page's radius, so the page's own straight-line distances decide which
 * centers are inside it.
 */
const RADIUS_MARGIN_KM = 1

/** A nearby search includes unmapped listings so the finder can show them separately. */
function nearbyQuery(near: Nearby | null) {
  if (!near) return {}
  return {
    near_lat: near.latitude,
    near_lon: near.longitude,
    ...(near.radiusKm
      ? { radius_km: near.radiusKm + RADIUS_MARGIN_KM, include_unlocated: true }
      : {}),
  }
}

const nearbyKey = (near: Nearby | null) =>
  near ? `${near.latitude},${near.longitude}/${near.radiusKm ?? 'any'}` : 'everywhere'

/** Sites have no order by distance, so only a radius changes which are asked for. */
const sitesWithin = (near: Nearby | null) => (near?.radiusKm ? near : null)

export const trainingKeys = {
  sites: (near: Nearby | null = null) =>
    ['training', 'sites', nearbyKey(sitesWithin(near))] as const,
  listings: (codes: readonly string[], near: Nearby | null = null) =>
    ['training', 'listings', [...codes].sort(), nearbyKey(near)] as const,
  offerings: (centerId: string) => ['training', 'offerings', centerId] as const,
}

/**
 * The active training providers and assessment centers, with their locations when on file: those within a radius
 * of the learner, or every one in the country.
 */
export const sitesQuery = (near: Nearby | null = null) =>
  queryOptions<{ providers: Provider[]; assessmentSites: AssessmentSite[] }, ApiError>({
    queryKey: trainingKeys.sites(near),
    queryFn: async ({ signal }) => {
      const query = nearbyQuery(sitesWithin(near))
      const [providers, assessmentSites] = await Promise.all([
        unwrap(api.GET('/api/v1/training-providers', { params: { query }, signal })),
        unwrap(api.GET('/api/v1/assessment-centers', { params: { query }, signal })),
      ])
      return { providers, assessmentSites }
    },
    staleTime: 5 * MINUTE,
  })

/** Every page of a listing, up to MAX_PAGES. `more` says whether some were left unread. */
async function allPages<T>(
  fetchPage: (offset: number) => Promise<T[]>,
): Promise<{ rows: T[]; more: boolean }> {
  const rows: T[] = []
  for (let page = 0; page < MAX_PAGES; page++) {
    const batch = await fetchPage(page * PAGE_SIZE)
    rows.push(...batch)
    if (batch.length < PAGE_SIZE) return { rows, more: false }
  }
  return { rows, more: true }
}

export interface Listings {
  programs: Program[]
  schedules: Schedule[]
  /** Some listings weren't read: a qualification narrows the search. */
  truncated: boolean
}

/**
 * The programs and assessment schedules for the chosen qualifications, or for all of them. Near the learner, they
 * come nearest first, so a list too long to read in full leaves out the farthest.
 */
export const listingsQuery = (codes: readonly string[], near: Nearby | null = null) =>
  queryOptions<Listings, ApiError>({
    queryKey: trainingKeys.listings(codes, near),
    queryFn: async ({ signal }) => {
      const result: Listings = { programs: [], schedules: [], truncated: false }
      // Filtered here, once, so the map, the lists and a center's details always agree.
      const today = philippineDay(new Date())
      for (const code of codes.length ? codes : [undefined]) {
        const query = { ...(code ? { qualification_code: code } : {}), ...nearbyQuery(near) }
        const [programs, schedules] = await Promise.all([
          allPages((offset) =>
            unwrap(
              api.GET('/api/v1/training-programs', {
                params: { query: { ...query, limit: PAGE_SIZE, offset } },
                signal,
              }),
            ),
          ),
          allPages((offset) =>
            unwrap(
              api.GET('/api/v1/assessment-schedules', {
                params: { query: { ...query, limit: PAGE_SIZE, offset } },
                signal,
              }),
            ),
          ),
        ])
        result.programs.push(...programs.rows.filter((program) => isShowable(program, today)))
        result.schedules.push(...schedules.rows.filter((schedule) => isShowable(schedule, today)))
        result.truncated ||= programs.more || schedules.more
      }
      return result
    },
    staleTime: 2 * MINUTE,
  })

/**
 * Everything one center offers that a learner may see, whatever the search: a training center's programs or an
 * assessment center's schedules. Its details list all of them, matched or not (Card 2).
 */
export const offeringsQuery = (center: Pick<Center, 'id' | 'kind'>) =>
  queryOptions<Array<Program | Schedule>, ApiError>({
    queryKey: trainingKeys.offerings(center.id),
    queryFn: async ({ signal }) => {
      const siteId = Number(center.id.slice(center.id.indexOf('-') + 1))
      const today = philippineDay(new Date())
      const { rows } =
        center.kind === 'training'
          ? await allPages<Program | Schedule>((offset) =>
              unwrap(
                api.GET('/api/v1/training-programs', {
                  params: { query: { provider_id: siteId, limit: PAGE_SIZE, offset } },
                  signal,
                }),
              ),
            )
          : await allPages<Program | Schedule>((offset) =>
              unwrap(
                api.GET('/api/v1/assessment-schedules', {
                  params: { query: { center_id: siteId, limit: PAGE_SIZE, offset } },
                  signal,
                }),
              ),
            )
      return rows.filter((listing) => isShowable(listing, today))
    },
    staleTime: 2 * MINUTE,
  })

export interface FitRequest {
  /** Ranking eligibility depends on the account's verified certificates. */
  learnerId: string | null
  code: string
  /** The learner's goal from Find my pathway, if any: in the request body only. */
  goal: string | null
  /** A place the learner searched for, never their own location: the API keeps an audit of every ranking. */
  place: Point | null
  mode: DeliveryMode | null
  scholarship: boolean
}

export interface ProgramFit {
  /** Unconfirmed services have reasons but no recommendation score. */
  score?: number
  explanation: string[]
}

/** How well a qualification's programs fit the learner, by program id, with why. */
export const fitQuery = ({ learnerId, code, goal, place, mode, scholarship }: FitRequest) =>
  queryOptions<Map<number, ProgramFit>, ApiError>({
    queryKey: ['training', 'fit', learnerId, code, goal, place, mode, scholarship],
    queryFn: async ({ signal }) => {
      const ranking = await unwrap(
        api.POST('/api/v1/recommendations/training', {
          body: {
            qualification_code: code,
            goal: goal || null,
            preferred_delivery_mode: mode,
            needs_scholarship: scholarship,
            require_confirmed_availability: true,
            limit: 50,
            // Rounded to about 10 km, as the ranking audit keeps it.
            ...(place
              ? {
                  near_lat: Math.round(place.latitude * 10) / 10,
                  near_lon: Math.round(place.longitude * 10) / 10,
                }
              : {}),
          },
          signal,
        }),
      )
      const fits = new Map<number, ProgramFit>()
      for (const item of ranking.results) {
        fits.set(item.program.id, { score: item.score, explanation: item.explanation })
      }
      for (const item of ranking.requires_verification ?? []) {
        fits.set(item.program.id, { explanation: item.reasons })
      }
      return fits
    },
    // Service evidence and learner eligibility can change during a visit.
    staleTime: MINUTE,
    gcTime: 30 * MINUTE,
  })

// Six decimal places (about 11 cm), all the router uses: the registry's coordinates carry up to 15.
const point = ({ latitude, longitude }: Point) =>
  `${Number(latitude.toFixed(6))},${Number(longitude.toFixed(6))}`

/**
 * Routes from the learner's approximate location to a center, for each travel mode the router has, then a flight
 * estimate for a long trip. Kept for the visit, so the router is asked once per trip; modes it couldn't route come
 * back in missing_modes, and asking again (refetch) retries them.
 */
export const directionsQuery = (origin: Point, destination: Point) =>
  queryOptions<Directions, ApiError>({
    queryKey: ['training', 'routes', point(origin), point(destination)],
    queryFn: ({ signal }) =>
      unwrap(
        api.GET('/api/v1/routes', {
          params: { query: { origin: point(origin), destination: point(destination) } },
          signal,
        }),
      ),
    staleTime: Infinity,
    gcTime: 30 * MINUTE,
    retry: false,
  })

/** This deployment's settings: the map key, and whether directions are on. */
export const clientConfigQuery = queryOptions<ClientConfig, ApiError>({
  queryKey: ['client-config'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/client-config', { signal })),
  staleTime: Infinity,
})

/** Applies for an assessment schedule. The center reviews the application. */
export function applyForAssessment(scheduleId: number, requestId: string): Promise<Application> {
  return unwrap(
    api.POST('/api/v1/me/assessment-applications', {
      body: { schedule_id: scheduleId, request_id: requestId },
    }),
  )
}
