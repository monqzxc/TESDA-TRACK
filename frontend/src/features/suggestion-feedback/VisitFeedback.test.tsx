import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { renderWithQuery } from '../../test/query.tsx'
import { server } from '../../test/server.ts'
import { VisitFeedback } from './VisitFeedback.tsx'

const center = { id: 'training:42', kind: 'training', name: 'Truck Driving Academy' } as const

beforeEach(() => sessionStorage.clear())

function collect(status = 204) {
  const bodies: Record<string, unknown>[] = []
  server.use(
    http.post('*/api/v1/feedback/visits', async ({ request }) => {
      bodies.push((await request.json()) as Record<string, unknown>)
      return status === 204
        ? new HttpResponse(null, { status })
        : HttpResponse.json({ detail: 'Try again later.' }, { status })
    }),
  )
  return bodies
}

it('saves each tap on one receipt, then the comment, and thanks the learner', async () => {
  const bodies = collect()
  const user = userEvent.setup()
  renderWithQuery(<VisitFeedback center={center} qualificationCode="DRV-NC-II" routed />)
  expect(screen.queryByRole('group', { name: 'Will you go to this center?' })).toBeNull()

  await user.click(screen.getByRole('button', { name: 'Helpful' }))
  const decision = await screen.findByRole('group', { name: 'Will you go to this center?' })
  await user.click(within(decision).getByRole('button', { name: 'No' }))
  await user.click(await screen.findByRole('button', { name: 'Too far' }))
  await user.type(
    screen.getByRole('textbox', { name: 'Anything you want to tell us? (optional)' }),
    '  Malayo po sa amin  ',
  )
  await user.click(screen.getByRole('button', { name: 'Send feedback' }))
  expect(await screen.findByText('Thank you! Your feedback was recorded.')).toBeVisible()

  expect(bodies).toHaveLength(4)
  expect(new Set(bodies.map((body) => body.receipt)).size).toBe(1)
  expect(bodies[0]).toMatchObject({
    center_kind: 'training',
    center_key: '42',
    qualification_code: 'DRV-NC-II',
    rating: 4,
    decision: null,
    routed: true,
  })
  expect(bodies[3]).toMatchObject({
    rating: 4,
    decision: 'no',
    reason: 'too_far',
    comment: 'Malayo po sa amin',
  })
})

it('drops the reason when the learner switches to yes', async () => {
  const bodies = collect()
  const user = userEvent.setup()
  renderWithQuery(<VisitFeedback center={center} routed />)
  await user.click(screen.getByRole('button', { name: 'Okay' }))
  await user.click(await screen.findByRole('button', { name: 'Maybe' }))
  await user.click(await screen.findByRole('button', { name: 'Too expensive' }))
  await user.click(screen.getByRole('button', { name: 'Yes, I will go' }))
  expect(screen.queryByRole('group', { name: 'What is stopping you?' })).toBeNull()
  await screen.findByText('Answer saved.')
  expect(bodies.at(-1)).toMatchObject({ decision: 'yes', reason: null })
})

it('remembers a sent answer for the tab, but not one the server refused', async () => {
  collect(503)
  const user = userEvent.setup()
  let view = renderWithQuery(<VisitFeedback center={center} routed />)
  await user.click(screen.getByRole('button', { name: 'Very helpful' }))
  await user.click(screen.getByRole('button', { name: 'Send feedback' }))
  expect(await screen.findByRole('alert')).toBeVisible()
  view.unmount()
  view = renderWithQuery(<VisitFeedback center={center} routed />)
  expect(screen.queryByText('Thank you! Your feedback was recorded.')).toBeNull()

  collect()
  await user.click(screen.getByRole('button', { name: 'Very helpful' }))
  await user.click(screen.getByRole('button', { name: 'Send feedback' }))
  await screen.findByText('Thank you! Your feedback was recorded.')
  view.unmount()
  renderWithQuery(<VisitFeedback center={center} routed />)
  expect(screen.getByText('Thank you! Your feedback was recorded.')).toBeVisible()
})
