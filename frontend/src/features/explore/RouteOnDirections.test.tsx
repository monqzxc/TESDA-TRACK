import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithAuth } from '../../test/account.tsx'
import { mockMediaQueries } from '../../test/matchMedia.ts'
import { openCenterList } from '../../test/explore.ts'
import { server } from '../../test/server.ts'
import { cebuCenter, cookeryProgram, manilaInstitute, REGIONS } from '../../test/training.ts'
import type { CenterMapProps } from '../training/CenterMapTypes.ts'
import type { Program } from '../training/centers.ts'
import { useTrainingStore } from '../training/state.ts'
import ExplorePage from './ExplorePage.tsx'
import { useDemandStore, useExploreStore } from './useExplore.ts'

// The map stands in as a list of its pins, saying whether a route is drawn.
vi.mock('../training/CenterMap.tsx', () => ({
  default: (props: CenterMapProps) => (
    <ul
      data-testid="map"
      data-route={props.route ? 'on' : 'off'}
      data-wide={String(Boolean(props.routeWide))}
    >
      {props.centers.map((center) => (
        <li key={center.id}>{center.name}</li>
      ))}
    </ul>
  ),
}))

const manilaCookery: Program = {
  ...cookeryProgram,
  id: 41,
  provider: {
    id: manilaInstitute.id,
    name: manilaInstitute.name,
    region_code: manilaInstitute.region_code,
    city: manilaInstitute.city,
    latitude: manilaInstitute.latitude,
    longitude: manilaInstitute.longitude,
  },
}

const MAKATI = { latitude: 14.55, longitude: 121.02, label: 'Makati', pinned: false }

beforeEach(() => {
  localStorage.setItem('track.explore.locationAsked', 'no')
  useExploreStore.getState().setSearch({
    query: 'I want to learn how to cook',
    result: {
      profile: { intent: 'training_recommendation' },
      matches: [{ qualification: cookeryProgram.qualification, score: 90, reason: 'Matched cook' }],
    },
  })
  openCenterList()
  useDemandStore.setState({
    region: undefined,
    scope: undefined,
    locality: null,
    code: null,
    offset: 0,
  })
  useTrainingStore.setState({
    useLocation: false,
    location: null,
    locating: false,
    placeText: 'Makati',
    placePoint: MAKATI,
    locationError: null,
    routeTo: null,
  })
  const programs = [cookeryProgram, manilaCookery]
  server.use(
    http.get('*/api/v1/client-config', () =>
      HttpResponse.json({ carto_key: '', routing_enabled: true, skills_bridge_enabled: false }),
    ),
    http.get('*/api/v1/regions', () => HttpResponse.json(REGIONS)),
    http.get('*/api/v1/qualifications', () => HttpResponse.json([])),
    http.get('*/api/v1/training-providers', () => HttpResponse.json([manilaInstitute, cebuCenter])),
    http.get('*/api/v1/training-programs', ({ request }) => {
      const code = new URL(request.url).searchParams.get('qualification_code')
      return HttpResponse.json(programs.filter((p) => !code || p.qualification.code === code))
    }),
    http.get('*/api/v1/routes', () =>
      HttpResponse.json({
        routing_enabled: true,
        routes: [],
        missing_modes: ['car', 'bike', 'foot'],
      }),
    ),
  )
})

afterEach(() => vi.unstubAllGlobals())

const renderPage = (path = '/explore?layout=classic') =>
  renderWithAuth(
    <MemoryRouter initialEntries={[path]}>
      <ExplorePage />
    </MemoryRouter>,
  )

const pinNames = () =>
  within(screen.getByTestId('map'))
    .queryAllByRole('listitem')
    .map((item) => item.textContent)

describe('Explore: route on Directions', () => {
  const openManila = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(await screen.findByRole('button', { name: /Manila Welding Institute/ }))
    await screen.findByRole('heading', { name: 'Manila Welding Institute' })
  }

  it('opens a center without drawing a route', async () => {
    renderPage()
    const user = userEvent.setup()
    await openManila(user)
    expect(useTrainingStore.getState().routeTo).toBeNull()
    expect(screen.getByTestId('map')).toHaveAttribute('data-route', 'off')
  })

  it('draws the route, and shows only the routed center, when Directions is pressed', async () => {
    renderPage()
    const user = userEvent.setup()
    await screen.findByRole('button', { name: /Manila Welding Institute/ })
    expect(pinNames().length).toBeGreaterThan(1)
    await openManila(user)
    await user.click(screen.getByRole('button', { name: /^Directions$/ }))
    expect(useTrainingStore.getState().routeTo).not.toBeNull()
    expect(screen.getByTestId('map')).toHaveAttribute('data-route', 'on')
    expect(pinNames()).toEqual(['Manila Welding Institute'])
    // Google Maps stays a quiet link beside it, for turn-by-turn directions.
    expect(screen.getByRole('link', { name: /Google Maps/ })).toHaveAttribute('target', '_blank')
  })

  it('brings the other centers back when going back or hiding the route', async () => {
    renderPage()
    const user = userEvent.setup()
    await openManila(user)
    await user.click(screen.getByRole('button', { name: /^Directions$/ }))
    await user.click(screen.getByRole('button', { name: /Back to results/ }))
    expect(useTrainingStore.getState().routeTo).toBeNull()
    expect(pinNames().length).toBeGreaterThan(1)

    await openManila(user)
    expect(useTrainingStore.getState().routeTo).toBeNull()
    await user.click(screen.getByRole('button', { name: /^Directions$/ }))
    await user.click(await screen.findByRole('button', { name: /Hide route/ }))
    expect(useTrainingStore.getState().routeTo).toBeNull()
    expect(pinNames().length).toBeGreaterThan(1)
  })

  it('keeps the list and map mounted while a desktop preview automatically loads its route', async () => {
    mockMediaQueries({ '(min-width: 769px)': true })
    renderPage('/explore?layout=list')
    const user = userEvent.setup()
    const panel = screen.getByRole('region', { name: 'What can you do?' })
    await user.click(screen.getByRole('button', { name: /^(Top in demand|Around you)/ }))
    const around = screen.getByRole('region', { name: 'Around you' })
    const [row] = await within(panel).findAllByRole('button', { name: /Manila Welding Institute/ })
    const map = screen.getByTestId('map')
    await user.click(row)
    const preview = await screen.findByRole('article', { name: 'Manila Welding Institute' })
    await waitFor(() => expect(map).toHaveAttribute('data-route', 'on'))
    expect(screen.getByTestId('map')).toBe(map)
    expect(row).toBeVisible()
    expect(row.closest('[inert]')).toBeNull()
    expect(panel).toBeVisible()
    expect(screen.getByRole('region', { name: 'Around you' })).toBe(around)
    expect(around).toBeVisible()
    expect(map.closest('[data-route-intro]')).toBeNull()
    expect(map).toHaveAttribute('data-wide', 'false')
    await user.click(within(preview).getByRole('button', { name: 'Close' }))
    expect(screen.getByTestId('map')).toBe(map)
    expect(row).toBeVisible()
    await user.click(row)
    await waitFor(() => expect(map).toHaveAttribute('data-route', 'on'))
    expect(map.closest('[data-route-intro]')).toBeNull()
    expect(row.closest('[inert]')).toBeNull()
  })

  it('does not route when the page cannot draw routes', async () => {
    server.use(
      http.get('*/api/v1/client-config', () =>
        HttpResponse.json({ carto_key: '', routing_enabled: false, skills_bridge_enabled: false }),
      ),
    )
    renderPage()
    const user = userEvent.setup()
    await openManila(user)
    expect(useTrainingStore.getState().routeTo).toBeNull()
    expect(screen.queryByRole('button', { name: /^Show route on the map$/ })).toBeNull()
    expect(pinNames().length).toBeGreaterThan(1)
  })
})
