import { describe, expect, it } from 'vitest'
import { en } from '../copy/en.ts'
import { getCopy } from './copy.ts'

// Official catalog names, sample identities and already-Filipino examples stay unchanged.
const retained = new Set([
  'Cookery NC II',
  'Commercial Cooking NC II',
  'Housekeeping NC II',
  'Food and Beverage Services NC II',
  'Makati City',
  'QC Skills Training Center',
  'Juan Dela Cruz · TSP 1234-5678-90',
  'Marunong ako magluto',
  'Marunong ako maghugas',
  '2.4 km · 8 min',
])

function missing(source: unknown, translated: unknown): string[] {
  if (typeof source === 'string')
    return retained.has(source) || translated !== source ? [] : [source]
  if (typeof source === 'function' && typeof translated === 'function') {
    const args = Array.from({ length: Math.max(source.length, 1) }, (_, i) => `{${i}}`)
    return missing(
      Reflect.apply(source, undefined, args),
      Reflect.apply(translated, undefined, args),
    )
  }
  if (source && typeof source === 'object') {
    return Object.entries(source).flatMap(([key, value]) =>
      missing(value, (translated as Record<string, unknown>)[key]),
    )
  }
  return []
}

describe('Filipino landing copy', () => {
  it('translates every landing sentence while preserving official names', () => {
    expect(missing(en.landingPage, getCopy('tl').landingPage)).toEqual([])
  })
})
