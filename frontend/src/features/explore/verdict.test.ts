import { describe, expect, it } from 'vitest'
import type { Center, Program } from '../training/centers.ts'
import { rankCombinedCenters } from './recommend.ts'
import { centerVerdict, type VerdictSource } from './verdict.ts'

const CODE = 'DRIVING'

const training = (id: string, distanceKm: number | null, codes: string[] = [CODE]): Center =>
  ({
    id,
    kind: 'training',
    name: id,
    regionCode: 'NCR',
    region: 'NCR',
    distanceKm,
    accredited: [],
    programs: codes.map((code) => ({ qualification: { code } }) as Program),
    schedules: [],
  }) as unknown as Center

const near = training('near', 3)
const second = training('second', 8)
const third = training('third', 12)
const fourth = training('fourth', 18)
const far = training('far', 70)
const other = training('other', 2, ['WELDING'])
const all = [near, second, third, fourth, far, other]

const source = (overrides: Partial<VerdictSource> = {}): VerdictSource => {
  const supply = all.filter((center) => center.programs.some((p) => p.qualification.code === CODE))
  return {
    ranked: rankCombinedCenters({ supply, code: CODE, rangeKm: 25, limit: 50 }),
    focusCode: CODE,
    focusName: 'Driving NC II',
    centers: all,
    rangeKm: 25,
    searched: true,
    ...overrides,
  }
}

describe('centerVerdict', () => {
  it('calls the first of its kind the best pick, the shortest trip, with no alternative', () => {
    expect(centerVerdict(near, CODE, source())).toMatchObject({
      tier: 'best',
      trip: 'nearest',
      fits: true,
      alternative: null,
    })
  })

  it('calls the next two great picks and the rest good options, pointing to the best', () => {
    expect(centerVerdict(second, CODE, source())).toMatchObject({ tier: 'good', trip: 'inRange' })
    expect(centerVerdict(third, CODE, source())?.tier).toBe('good')
    expect(centerVerdict(fourth, CODE, source())).toMatchObject({
      tier: 'fair',
      alternative: near,
    })
  })

  it('says a center past the range, or not offering the goal, is not the best route', () => {
    expect(centerVerdict(far, CODE, source())).toMatchObject({ tier: 'far', trip: 'outside' })
    // Nearest of all, but it doesn't teach driving.
    expect(centerVerdict(other, CODE, source())).toMatchObject({ tier: 'far', fits: false })
  })

  it('ranks for the qualification the center was opened from, not only the one in focus', () => {
    expect(centerVerdict(other, 'WELDING', source())).toMatchObject({ tier: 'best', fits: true })
  })

  it('says nothing without a search', () => {
    expect(centerVerdict(near, CODE, source({ searched: false }))).toBeNull()
  })
})
