import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { weldingProgram } from '../../test/training.ts'
import type { Program } from './centers.ts'
import { ScholarshipSummary } from './ScholarshipSummary.tsx'

const program = (index: number, day: string | null = '2099-12-31'): Program => ({
  ...weldingProgram,
  id: index,
  qualification: {
    ...weldingProgram.qualification,
    code: `COURSE-${index}`,
    name: `Course ${index}`,
  },
  scholarship_open: true,
  scholarship_is_sample: true,
  scholarship_closes_on: day,
})

describe('ScholarshipSummary', () => {
  it('keeps a large scholarship list compact and shows a shared closing date once', async () => {
    const first = program(1)
    render(
      <ScholarshipSummary
        programs={[first, first, ...Array.from({ length: 19 }, (_, i) => program(i + 2))]}
      />,
    )
    expect(screen.getAllByText('Scholarship closes 2099-12-31')).toHaveLength(1)
    expect(screen.getByText('20 qualifications with open scholarships')).toBeVisible()
    expect(screen.getByText('Sample scholarship data for the December 2 demo.')).toBeVisible()
    expect(screen.getByText('Course 3')).toBeVisible()
    expect(screen.getByText('Course 4')).not.toBeVisible()
    await userEvent.click(screen.getByText('Show 17 more programs'))
    expect(screen.getByText('Course 4')).toBeVisible()
  })

  it('preserves different closing dates and does not invent an unknown date', () => {
    render(
      <ScholarshipSummary programs={[program(1), program(2, '2099-11-30'), program(3, null)]} />,
    )
    expect(screen.getByText('Scholarship closes 2099-12-31')).toBeVisible()
    expect(screen.getByText('Scholarship closes 2099-11-30')).toBeVisible()
    expect(screen.getByText('Course 3')).toBeVisible()
    expect(screen.queryByText(/null/)).not.toBeInTheDocument()
  })

  it('excludes closed scholarships and does not label genuine scholarships as sample', () => {
    render(
      <ScholarshipSummary
        programs={[
          { ...program(1), scholarship_is_sample: false },
          { ...program(2), scholarship_open: false },
        ]}
      />,
    )
    expect(screen.queryByText('Course 2')).not.toBeInTheDocument()
    expect(screen.queryByText(/Sample scholarship/)).not.toBeInTheDocument()
  })
})
