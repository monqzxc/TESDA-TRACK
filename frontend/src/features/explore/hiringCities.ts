import type { components } from '../../api/schema.d.ts'
import { distanceKm, type Point } from '../training/centers.ts'
import { exactPlace, gazetteer } from '../training/places.ts'
import { provinceName } from '../training/provinceName.ts'
import { roundKm } from './explore.ts'
import { readable } from './jobDisplay.ts'

type AreaCity = components['schemas']['AreaCity']
type JobPosting = components['schemas']['JobPosting']

const SHOWN = 6

export interface HiringCity {
  locality: string
  name: string
  postings: number
  pay: number | null
  /** From the learner's place; null without one, or for a city the place list doesn't know. */
  km: number | null
}

// "SAN FERNANDO (CAPITAL)", and the source's own unclosed "SAMAR (WESTERN SAMAR".
const plain = (text: string) => text.replace(/\s*\([^)]*\)?/g, '').trim()

/** "CITY OF MAKATI, NCR, FOURTH DISTRICT" as its city and its province ("Metro Manila" for the capital region). */
function parts(locality: string) {
  const [city = '', ...rest] = locality.split(', ')
  const area = rest.join(', ')
  return {
    city: readable(plain(city)),
    province: /\bNCR\b|METRO MANILA/i.test(area)
      ? 'Metro Manila'
      : provinceName(plain(rest.at(-1) ?? '')),
  }
}

/** Posting records by the city they name, as the API groups a qualification's: most postings first, with median pay. */
export function groupByCity(
  postings: readonly Pick<JobPosting, 'location' | 'salary_php'>[],
): AreaCity[] {
  const groups = new Map<string, number[]>()
  const counts = new Map<string, number>()
  for (const { location, salary_php } of postings) {
    if (!location) continue
    counts.set(location, (counts.get(location) ?? 0) + 1)
    const pay = groups.get(location) ?? []
    if (salary_php) pay.push(salary_php)
    groups.set(location, pay)
  }
  return [...counts]
    .map(([locality, posting_count]) => ({
      locality,
      posting_count,
      salary_median: median(groups.get(locality) ?? []),
    }))
    .sort((a, b) => b.posting_count - a.posting_count || a.locality.localeCompare(b.locality))
}

function median(values: number[]): number | null {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = sorted.length >> 1
  return Math.round(
    sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2,
  )
}

/** The first cities of an area (the API lists the most postings first), and how many more it has. */
export function hiringCities(
  cities: readonly AreaCity[],
  from: Point | null | undefined,
): { shown: HiringCity[]; more: number } {
  const shown = cities.slice(0, SHOWN).map((entry) => {
    const { city, province } = parts(entry.locality)
    // Only with its province: there are several San Fernandos.
    const place = from && province ? exactPlace(`${city}, ${province}`, gazetteer()) : null
    return {
      locality: entry.locality,
      name: city,
      postings: entry.posting_count,
      pay: entry.salary_median ?? null,
      km: from && place ? roundKm(distanceKm(from, place)) : null,
    }
  })
  return { shown, more: cities.length - shown.length }
}
