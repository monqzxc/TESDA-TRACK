import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderWithQuery } from '../../test/query.tsx'
import { server } from '../../test/server.ts'
import type { Center } from '../training/centers.ts'
import { ProvinceJobs } from './ProvinceJobs.tsx'
import type { Explore } from './useExplore.ts'

const SMAW = 'SMAW NC II'

function center(id: string, km: number, province: string, city: string, code = 'SMAW'): Center {
  return {
    id,
    kind: 'training',
    name: `Center ${id}`,
    regionCode: 'III',
    region: 'Central Luzon',
    province,
    city,
    address: null,
    latitude: 0,
    longitude: 0,
    email: null,
    phone: null,
    website: null,
    programs: [{ qualification: { code, name: SMAW } }] as unknown as Center['programs'],
    schedules: [],
    accredited: [],
    distanceKm: km,
  }
}

function explore(centers: Center[], reference = true): Explore {
  return {
    reference: reference ? { latitude: 0, longitude: 0 } : null,
    allCenters: centers,
    matches: [{ qualification: { code: 'SMAW', name: SMAW } }],
    catalog: [{ code: 'SMAW', name: SMAW, possible_jobs: ['Welder'] }],
  } as unknown as Explore
}

function serveJobs(items: object[]) {
  server.use(
    http.get('*/api/v1/labor-market/jobs', ({ request }) => {
      expect(new URL(request.url).searchParams.get('province')).toBe('Nueva Ecija')
      return HttpResponse.json({
        items,
        total: items.length,
        posting_count: 9,
        employer_count: 3,
        limit: 10,
        offset: 0,
        region_code: null,
        province: 'Nueva Ecija',
        locality: null,
        localities: [],
        areas: [],
        snapshot_dates: ['2026-11-01'],
        posted_between: [],
        ordering: 'posting_count',
        personalized: false,
      })
    }),
  )
}

const job = (title: string, town: string) => ({
  title,
  posting_count: 3,
  employer_count: 1,
  localities: [town],
  region_codes: ['III'],
  linked_qualification: SMAW,
  salary_median: 18000,
})

// The nearest center (for the province) is in Nueva Ecija; the nearest SMAW training is 72.5 km away.
const far = [
  center('near', 3, 'Nueva Ecija', 'Carranglan', 'OTHER'),
  center('baguio', 72.5, 'Benguet', 'Baguio City'),
]

describe('ProvinceJobs', () => {
  it('lists up to 3 jobs with town, pay, qualification and nearest center; source line (AC1, AC2, AC5)', async () => {
    serveJobs([
      job('Welder', 'San Jose City'),
      job('Pipe Welder', 'Cabanatuan City'),
      job('Fabricator', 'Gapan'),
      job('Fitter', 'Muñoz'),
    ])
    renderWithQuery(<ProvinceJobs explore={explore(far)} />)
    expect(await screen.findByRole('heading', { name: 'Jobs posted in Nueva Ecija' })).toBeVisible()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getAllByText(/San Jose City · Typically ₱18,000 a month/)[0]).toBeVisible()
    expect(screen.getAllByText(`Qualification: ${SMAW}`).length).toBeGreaterThan(0)
    expect(
      screen.getAllByText(/Nearest center: Center baguio · 72.5 km · .* · Baguio City/)[0],
    ).toBeVisible()
    expect(screen.getByText('Job postings on PhilJobNet, Nov 1, 2026')).toBeVisible()
  })

  it("opens the qualification's centers and Back returns to the results (AC3)", async () => {
    serveJobs([job('Welder', 'San Jose City')])
    renderWithQuery(<ProvinceJobs explore={explore(far)} />)
    await userEvent.click(await screen.findByRole('button', { name: /Welder/ }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Center baguio')
    await userEvent.click(screen.getByRole('button', { name: 'Back to results' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Jobs posted in Nueva Ecija' })).toBeVisible()
  })

  it('is hidden when the province has no postings (AC4)', async () => {
    serveJobs([])
    const { container } = renderWithQuery(<ProvinceJobs explore={explore(far)} />)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(container).toBeEmptyDOMElement()
  })

  it('is hidden when training is near or the place is unknown', () => {
    const near = [center('near', 3, 'Nueva Ecija', 'Carranglan')]
    expect(
      renderWithQuery(<ProvinceJobs explore={explore(near)} />).container,
    ).toBeEmptyDOMElement()
    expect(
      renderWithQuery(<ProvinceJobs explore={explore(far, false)} />).container,
    ).toBeEmptyDOMElement()
  })
})
