import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithAuth } from '../../test/account.tsx'
import { mockMediaQueries } from '../../test/matchMedia.ts'
import { server } from '../../test/server.ts'
import { manilaInstitute, REGIONS, weldingProgram } from '../../test/training.ts'
import type { CenterMapProps } from '../training/CenterMapTypes.ts'
import { useTrainingStore } from '../training/state.ts'
import ExplorePage from './ExplorePage.tsx'
import { LAYOUT_KEY } from './layoutMode.ts'
import { useDemandStore, useExploreStore } from './useExplore.ts'

// The guided layout (?layout=guided): the map with a chat dock at the bottom and simple icons on the right.
vi.mock('../training/CenterMap.tsx', () => ({
  default: (props: CenterMapProps) => (
    <ul data-testid="map" data-route={props.route ? 'yes' : 'no'}>
      {props.centers.length}
    </ul>
  ),
}))

const WELDING = weldingProgram.qualification

beforeEach(() => {
  sessionStorage.clear()
  // From a tablet up.
  mockMediaQueries({ '(min-width: 769px)': true })
  useExploreStore.getState().reset()
  useExploreStore.getState().setSearch({
    query: 'I can weld',
    result: {
      profile: { intent: 'training_recommendation' },
      matches: [{ qualification: WELDING, score: 80, reason: 'Matched weld' }],
    },
  })
  useDemandStore.setState({
    region: undefined,
    scope: undefined,
    locality: null,
    code: undefined,
    offset: 0,
  })
  useTrainingStore.setState({
    useLocation: true,
    location: { latitude: 14.5547, longitude: 121.0244 },
    locating: false,
    placeText: '',
    placePoint: null,
    locationError: null,
    routeTo: null,
  })
  server.use(
    http.get('*/api/v1/regions', () => HttpResponse.json(REGIONS)),
    http.get('*/api/v1/qualifications', () => HttpResponse.json([])),
    http.get('*/api/v1/training-providers', () => HttpResponse.json([manilaInstitute])),
    http.get('*/api/v1/training-programs', () => HttpResponse.json([weldingProgram])),
    http.get('*/api/v1/client-config', () =>
      HttpResponse.json({ carto_key: '', routing_enabled: true, skills_bridge_enabled: false }),
    ),
  )
})

const open = (path: string) =>
  renderWithAuth(
    <MemoryRouter initialEntries={[path]}>
      <ExplorePage />
    </MemoryRouter>,
  )

describe('the guided layout', () => {
  it('guided renders the dock and no left panel', async () => {
    open('/explore?layout=guided')
    const dock = await screen.findByTestId('chat-dock')
    expect(within(dock).getByRole('searchbox')).toBeInTheDocument()
    expect(within(dock).getByRole('button', { name: /^How far can you go\?/ })).toBeInTheDocument()
    expect(within(dock).getByRole('button', { name: 'Search' })).toBeInTheDocument()
    // No left panel, no supply and demand strip, no floating "Around you" card.
    expect(screen.queryByRole('region', { name: 'Supply and demand analysis' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Show less' })).toBeNull()
    expect(sessionStorage.getItem(LAYOUT_KEY)).toBe('guided')
  })

  it('view toggles are in the column and filter the view', async () => {
    const user = userEvent.setup()
    open('/explore?layout=guided')
    const toggles = await screen.findByRole('group', { name: 'Show on the map' })
    const training = within(toggles).getByRole('button', { name: 'Training centers' })
    await user.click(training)
    expect(training).toHaveAttribute('aria-pressed', 'true')
    await user.click(training)
    expect(training).toHaveAttribute('aria-pressed', 'false')
  })

  it('pressing the chat bar focuses the dock; the map docks it', async () => {
    const user = userEvent.setup()
    // Before a search: the chat floats at the bottom of the map.
    useExploreStore.getState().setSearch(null)
    open('/explore?layout=guided')
    const dock = await screen.findByTestId('chat-dock')
    await user.click(within(dock).getByRole('searchbox'))
    expect(dock).toHaveAttribute('data-mode', 'focused')
    await user.click(screen.getByTestId('chat-dock-scrim'))
    expect(dock).toHaveAttribute('data-mode', 'docked')
  })

  it('a center tap docks without starting the route', async () => {
    const user = userEvent.setup()
    open('/explore?layout=guided')
    const dock = await screen.findByTestId('chat-dock')
    await user.click(within(dock).getByRole('searchbox'))
    await user.click(
      await within(dock).findByRole('button', { name: 'See centers' }, { timeout: 4000 }),
    )
    const [center] = await within(dock).findAllByRole('button', {
      name: /Manila Welding Institute/,
    })
    await user.click(center!)
    // With results it is the side panel: it stays open, showing the center, and no route starts.
    expect(dock).toHaveAttribute('data-mode', 'side')
    expect(screen.getByTestId('map')).toHaveAttribute('data-route', 'no')
  })

  it('with results, the chat is a panel down the left edge that leaves the map clear', async () => {
    const user = userEvent.setup()
    open('/explore?layout=guided')
    const dock = await screen.findByTestId('chat-dock')
    expect(dock).toHaveAttribute('data-mode', 'side')
    expect(dock.style.width).toBe('440px')
    await user.click(within(dock).getByRole('searchbox'))
    // No dimmed map, and a press on the map leaves it open.
    expect(screen.queryByTestId('chat-dock-scrim')).toBeNull()
    await user.click(screen.getByTestId('map'))
    expect(dock).toHaveAttribute('data-mode', 'side')
  })

  it('on a phone, results keep the floating chat', async () => {
    mockMediaQueries({})
    open('/explore?layout=guided')
    const dock = await screen.findByTestId('chat-dock')
    expect(dock).not.toHaveAttribute('data-mode', 'side')
  })

  it('on a phone the dock sits above the Help button', async () => {
    mockMediaQueries({})
    open('/explore?layout=guided')
    const dock = await screen.findByTestId('chat-dock')
    expect(dock.style.bottom).toContain('56px')
  })

  it('moves the map legend to the top', async () => {
    const { container } = open('/explore?layout=guided')
    await screen.findByTestId('chat-dock')
    expect(container.querySelector('[data-legend-top]')).not.toBeNull()
  })

  it('classic is unchanged', async () => {
    open('/explore?layout=classic')
    expect(await screen.findByRole('button', { name: 'Show less' })).toBeInTheDocument()
    expect(screen.queryByTestId('chat-dock')).toBeNull()
  })
})

// The skills list (the default layout): the search sits in the left panel from the start, never floating in the
// middle of the map (the UI/UX team, 2026-11-30: an empty left side read as a gap).
describe('the skills list search panel', () => {
  const showLess = () => screen.getByRole('button', { name: 'Show less', hidden: true })

  it('before a search it is docked at the left, and a tap on the map leaves it open', async () => {
    const user = userEvent.setup()
    useExploreStore.getState().setSearch(null)
    const { container } = open('/explore?layout=list')
    const box = await screen.findByRole('searchbox')
    expect(container.querySelector('[data-legend-center]')).toBeNull()
    expect(box.closest('section')?.className).toContain('md:left-3')
    expect(box.closest('section')?.className).not.toContain('md:left-1/2')
    await user.click(box)
    expect(showLess()).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByTestId('map'))
    await new Promise((resolve) => setTimeout(resolve, 250))
    expect(showLess()).toHaveAttribute('aria-expanded', 'true')
  })

  it('keeps the chips beside the panel before a search', async () => {
    useExploreStore.getState().setSearch(null)
    open('/explore?layout=list')
    await screen.findByRole('searchbox')
    expect(
      screen
        .getAllByRole('group', { name: /./, hidden: true })
        .some((group) => group.className.includes('justify-center')),
    ).toBe(false)
  })
})
