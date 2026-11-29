import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { renderWithQuery } from '../../test/query.tsx'
import { server } from '../../test/server.ts'
import { FindJobs } from './FindJobs.tsx'
import type { Explore } from './useExplore.ts'

const COOKERY = 'Cookery NC II'

function explore(config: Partial<Explore['config']> = {}): Explore {
  return {
    config,
    demandCode: 'COOK',
    demandRegion: 'NCR',
    homeRegion: 'NCR',
    regions: [{ code: 'NCR', name: 'Metro Manila' }],
    matches: [{ qualification: { code: 'COOK', name: COOKERY } }],
  } as unknown as Explore
}

const show = (value: Explore) =>
  renderWithQuery(
    <MemoryRouter>
      <FindJobs explore={value} />
    </MemoryRouter>,
  )

describe('Find Jobs on TSP', () => {
  it('opens TSP Find Jobs for the skill and area in a new tab when the link is set', async () => {
    show(explore({ tsp_find_jobs_url: 'https://tsp.example.ph/find-jobs' }))
    const link = await screen.findByRole('link', {
      name: `Find Jobs on TSP for ${COOKERY} in Metro Manila (opens TESDA Skill Passport in a new tab)`,
    })
    expect(link).toHaveAttribute(
      'href',
      'https://tsp.example.ph/find-jobs?skill=Cookery+NC+II&area=Metro+Manila',
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it('opens our page for the top matching posting until TSP is set up', async () => {
    server.use(
      http.get('*/api/v1/labor-market/jobs', ({ request }) => {
        const query = new URL(request.url).searchParams
        expect(query.get('qualification_code')).toBe('COOK')
        expect(query.get('region_code')).toBe('NCR')
        return HttpResponse.json({ items: [{ title: 'Cook' }] })
      }),
      http.get('*/api/v1/labor-market/jobs/postings', ({ request }) => {
        expect(new URL(request.url).searchParams.get('title')).toBe('Cook')
        return HttpResponse.json({ items: [{ job_id: 'pjn-42' }], total: 1 })
      }),
    )
    show(explore())
    const link = await screen.findByRole('link', { name: /Find Jobs on TSP for Cookery NC II/ })
    expect(link).toHaveAttribute('href', '/jobs/pjn-42')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('is left out when there is no posting to open either', async () => {
    server.use(http.get('*/api/v1/labor-market/jobs', () => HttpResponse.json({ items: [] })))
    show(explore())
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByRole('link', { name: /Find Jobs on TSP/ })).not.toBeInTheDocument()
  })
})
