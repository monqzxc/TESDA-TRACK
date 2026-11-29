import { queryOptions, useQuery } from '@tanstack/react-query'
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson'
import cityUrl from './data/philippines-cities.json?url'
import type { Point } from './centers.ts'

export interface CityProperties {
  name: string
  psgc: number
}
export type City = Feature<Polygon | MultiPolygon, CityProperties>
export type CityBoundaries = FeatureCollection<Polygon | MultiPolygon, CityProperties>

/** The outline drawn around a selected center's city: a soft fill under a clear border, not a heat map. */
export const CITY_HIGHLIGHT = {
  color: '#1f6feb',
  fillOpacity: 0.1,
  lineOpacity: 0.85,
  lineWidth: 2.5,
} as const

export const cityBoundariesQuery = queryOptions({
  queryKey: ['map', 'philippines-cities', '2026-3q'],
  queryFn: async ({ signal }): Promise<CityBoundaries> => {
    const response = await fetch(cityUrl, { signal })
    if (!response.ok) throw new Error('City boundaries could not be loaded.')
    return response.json()
  },
  staleTime: Infinity,
})

/** The city outlines, fetched only once a center is selected: most visits never need them. */
export const useCityBoundaries = (enabled: boolean) => useQuery({ ...cityBoundariesQuery, enabled })

function inRing(x: number, y: number, ring: Position[]): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function inPolygon(x: number, y: number, rings: Position[][]): boolean {
  return inRing(x, y, rings[0]) && !rings.slice(1).some((hole) => inRing(x, y, hole))
}

/**
 * The city or municipality a point lies in, found by its outline rather than by name, so "San Jose City" and
 * "City of San Jose" agree. Null when the point is outside every outline, such as a pin just offshore.
 */
export function cityAt(point: Point | null, boundaries: CityBoundaries | undefined): City | null {
  if (!point || !boundaries) return null
  const { longitude: x, latitude: y } = point
  for (const city of boundaries.features) {
    const { geometry } = city
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
    if (polygons.some((rings) => inPolygon(x, y, rings))) return city
  }
  return null
}
