import { describe, expect, it } from 'vitest'
import { cityAt, provinceOf, type CityBoundaries } from './cityMap.ts'

const square = (
  name: string,
  x: number,
  y: number,
  hole = false,
): CityBoundaries['features'][number] => ({
  type: 'Feature',
  properties: { name, psgc: 1 },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [x, y],
        [x + 1, y],
        [x + 1, y + 1],
        [x, y + 1],
        [x, y],
      ],
      ...(hole
        ? [
            [
              [x + 0.4, y + 0.4],
              [x + 0.6, y + 0.4],
              [x + 0.6, y + 0.6],
              [x + 0.4, y + 0.6],
              [x + 0.4, y + 0.4],
            ],
          ]
        : []),
    ],
  },
})
const cities: CityBoundaries = {
  type: 'FeatureCollection',
  features: [square('Carranglan', 120, 15, true), square('Baguio', 120, 16)],
}

describe('cityAt', () => {
  it('is the city whose outline holds the point', () => {
    expect(cityAt({ latitude: 15.2, longitude: 120.2 }, cities)?.properties.name).toBe('Carranglan')
    expect(cityAt({ latitude: 16.5, longitude: 120.5 }, cities)?.properties.name).toBe('Baguio')
  })

  it('is none outside every outline, in a hole, or before the outlines load', () => {
    expect(cityAt({ latitude: 10, longitude: 124 }, cities)).toBeNull()
    expect(cityAt({ latitude: 15.5, longitude: 120.5 }, cities)).toBeNull()
    expect(cityAt({ latitude: 15.2, longitude: 120.2 }, undefined)).toBeNull()
  })
})

describe('provinceOf', () => {
  it('fills every city in the province and outlines only its outer edge', async () => {
    const all = (await import('./data/philippines-cities.json'))
      .default as unknown as CityBoundaries
    const sanFernando = cityAt({ latitude: 15.03, longitude: 120.69 }, all)
    expect(sanFernando?.properties.name).toBe('City of San Fernando')
    const [area, outline] = provinceOf(sanFernando, all).features
    expect(area.geometry.type).toBe('MultiPolygon')
    expect(area.geometry.coordinates.length).toBeGreaterThanOrEqual(21)
    const cityEdges = all.features
      .filter((f) => Math.floor(f.properties.psgc / 100000) === 3054)
      .flatMap((f) =>
        f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates,
      )
      .flat()
      .reduce((n, ring) => n + ring.length - 1, 0)
    expect(outline.geometry.coordinates.length).toBeGreaterThan(0)
    expect(outline.geometry.coordinates.length).toBeLessThan(cityEdges)
  })

  it('is empty with no city', () => {
    expect(provinceOf(null, undefined).features).toEqual([])
  })
})
