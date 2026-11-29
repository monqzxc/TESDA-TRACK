import { describe, expect, it } from 'vitest'
import { cityAt, type CityBoundaries } from './cityMap.ts'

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
