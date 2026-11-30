import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { components } from '../../api/schema.d.ts'
import { areaJobsQuery, jobPostingsQuery } from './demandApi.ts'
import { JobCities, QualificationCities } from './CitiesHiring.tsx'
import { groupByCity, hiringCities } from './hiringCities.ts'

// US-0026 (QA-2026-11-29-N2): the cities hiring in an area in demand.

type AreaJobs = components['schemas']['AreaJobs']

const MAKATI = { latitude: 14.5547, longitude: 121.0244 }
const names = [
  'CITY OF MAKATI, NCR, FOURTH DISTRICT',
  'QUEZON CITY, NCR, SECOND DISTRICT',
  'PASAY CITY, NCR, FOURTH DISTRICT',
  'CITY OF PASIG, NCR, SECOND DISTRICT',
  'CITY OF TAGUIG, NCR, FOURTH DISTRICT',
  'CITY OF MANILA, NCR, FIRST DISTRICT',
  'CITY OF MARIKINA, NCR, SECOND DISTRICT',
  'CITY OF MUNTINLUPA, NCR, FOURTH DISTRICT',
]
const cities = names.map((locality, i) => ({
  locality,
  posting_count: 20 - i,
  salary_median: i ? null : 22000,
}))

function show(data: Partial<AreaJobs>, reference: typeof MAKATI | null = null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(areaJobsQuery('NCR', null, 'CSR-NC-II').queryKey, {
    posting_count: 100,
    cities,
    snapshot_dates: ['2026-11-04'],
    ...data,
  } as AreaJobs)
  return render(
    <QueryClientProvider client={client}>
      <QualificationCities
        code="CSR-NC-II"
        region="NCR"
        job="Customer Services NC II"
        area="Metro Manila"
        from={reference}
      />
    </QueryClientProvider>,
  )
}

describe('CitiesHiring', () => {
  it('lists six cities, most postings first, and how many more (AC1), pay (AC2) and the source (AC4)', () => {
    show({})
    const rows = screen.getAllByRole('listitem').map((row) => row.textContent)
    expect(rows).toHaveLength(6)
    expect(rows[0]).toBe('City of Makati20 postings · about ₱22,000 a month')
    expect(rows[1]).toBe('Quezon City19 postings')
    expect(screen.getByText('+2 more ·', { exact: false })).toBeVisible()
    expect(screen.getByText(/Job postings on PhilJobNet, Nov 4, 2026/)).toBeVisible()
  })

  it('adds the distance once the place is known (AC3)', () => {
    show({}, MAKATI)
    expect(screen.getAllByRole('listitem')[1].textContent).toMatch(
      /^Quezon City19 postings · [\d.]+ km$/,
    )
  })

  it('shows nothing under three postings (AC5), or from an API without cities', () => {
    const { container, unmount } = show({ posting_count: 2 })
    expect(container).toBeEmptyDOMElement()
    unmount()
    expect(show({ cities: undefined }).container).toBeEmptyDOMElement()
  })
})

describe('JobCities', () => {
  const place = { region: 'NCR', province: null }
  const posting = (location: string | null, salary_php: number | null) => ({
    title: 'CALL CENTER AGENT',
    location,
    salary_php,
    observed_on: '2026-11-04',
  })
  const items = [
    posting('PASAY CITY, NCR, FOURTH DISTRICT', null),
    posting('QUEZON CITY, NCR, SECOND DISTRICT', 20000),
    posting('QUEZON CITY, NCR, SECOND DISTRICT', 24000),
    posting(null, 30000),
  ]
  function showJob(data: { items: typeof items; total: number }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    client.setQueryData(jobPostingsQuery('call center agent', place).queryKey, data as never)
    return render(
      <QueryClientProvider client={client}>
        <JobCities title="call center agent" place={place} from={null} />
      </QueryClientProvider>,
    )
  }

  it("groups the title's own postings by city", () => {
    showJob({ items, total: 4 })
    expect(
      screen.getByRole('region', { name: 'Cities hiring for Call Center Agent' }),
    ).toBeVisible()
    expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      'Quezon City2 postings · about ₱22,000 a month',
      'Pasay City1 posting',
    ])
  })

  it('shows nothing under three postings, or when only some of them came', () => {
    const { container, unmount } = showJob({ items: items.slice(0, 2), total: 2 })
    expect(container).toBeEmptyDOMElement()
    unmount()
    expect(showJob({ items, total: 9 }).container).toBeEmptyDOMElement()
  })

  it('leaves out postings without a city', () => {
    expect(groupByCity(items).reduce((sum, city) => sum + city.posting_count, 0)).toBe(3)
  })
})

describe('hiringCities', () => {
  it('measures a city in its own province, and none it cannot place', () => {
    const { shown } = hiringCities(
      [
        { locality: 'CITY OF SAN FERNANDO (CAPITAL), PAMPANGA', posting_count: 3 },
        { locality: 'CITY OF SAN FERNANDO (CAPITAL), LA UNION', posting_count: 3 },
        { locality: 'NABUNTURAN (CAPITAL), COMPOSTELA VALLEY', posting_count: 2 },
        { locality: 'NOWHERE, PAMPANGA', posting_count: 1 },
      ],
      MAKATI,
    )
    expect(shown.map((city) => city.name)).toEqual([
      'City of San Fernando',
      'City of San Fernando',
      'Nabunturan',
      'Nowhere',
    ])
    expect(shown[0].km).toBeLessThan(90)
    expect(shown[1].km).toBeGreaterThan(200)
    expect(shown[2].km).toBeGreaterThan(800)
    expect(shown[3].km).toBeNull()
  })
})
