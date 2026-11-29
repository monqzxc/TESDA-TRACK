import { queryOptions, useQuery } from '@tanstack/react-query'
import type {
  Feature,
  FeatureCollection,
  MultiLineString,
  MultiPolygon,
  Polygon,
  Position,
} from 'geojson'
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

/** The province around a selected center's city: a lighter fill with a solid border along the province's edge. */
export const PROVINCE_HIGHLIGHT = {
  color: '#1f6feb',
  fillOpacity: 0.07,
  lineOpacity: 0.9,
  lineWidth: 2,
} as const

export type ProvinceShape = FeatureCollection<MultiPolygon | MultiLineString, { name: string }>

/** A city's province (or Metro Manila district) code: the PSGC with its city and barangay digits dropped. */
const provinceCode = (psgc: number) => Math.floor(psgc / 100000)

/**
 * Every city and municipality in the city's province, as one shape: the cities' areas for the fill, and the province's
 * outer edge for the border. The cities share their borders point for point, so an edge two cities have in common is
 * inside the province and is dropped; the edges left over are its outline. An independent city with no province is
 * its own shape.
 */
export function provinceOf(
  city: City | null,
  boundaries: CityBoundaries | undefined,
): ProvinceShape {
  if (!city || !boundaries) return { type: 'FeatureCollection', features: [] }
  const code = provinceCode(city.properties.psgc)
  const members = boundaries.features.filter(
    (feature) => provinceCode(feature.properties.psgc) === code,
  )
  const polygons = members.flatMap(({ geometry }) =>
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates,
  )
  const key = (p: Position) => `${p[0]},${p[1]}`
  const edges = new Map<string, { from: Position; to: Position; count: number }>()
  for (const ring of polygons.flat()) {
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = [ring[i - 1], ring[i]]
      if (key(a) === key(b)) continue
      const id = key(a) < key(b) ? `${key(a)}|${key(b)}` : `${key(b)}|${key(a)}`
      const edge = edges.get(id)
      if (edge) edge.count++
      else edges.set(id, { from: a, to: b, count: 1 })
    }
  }
  const lines = [...edges.values()]
    .filter((edge) => edge.count === 1)
    .map((edge) => [edge.from, edge.to])
  const name = city.properties.name
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name },
        geometry: { type: 'MultiPolygon', coordinates: polygons },
      },
      {
        type: 'Feature',
        properties: { name },
        geometry: { type: 'MultiLineString', coordinates: lines },
      },
    ],
  }
}
