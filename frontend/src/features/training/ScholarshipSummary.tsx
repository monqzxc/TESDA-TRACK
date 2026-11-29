import { Icon } from '../../components/Icon.tsx'
import { useCopy } from '../../i18n/copy.ts'
import type { Program } from './centers.ts'
import { ScholarshipSampleNote } from './ScholarshipSampleNote.tsx'

/** A map pin may list hundreds of programs. Keep the overview short without hiding their scholarship details. */
export function ScholarshipSummary({ programs }: { programs: readonly Program[] }) {
  const en = useCopy()
  const copy = en.training.programs
  const open = [
    ...new Map(
      programs
        .filter((p) => p.scholarship_open)
        .map((p) => [`${p.qualification.code}:${p.scholarship_closes_on ?? ''}`, p]),
    ).values(),
  ]
  if (!open.length) return null
  const dates = new Set(open.map((p) => p.scholarship_closes_on ?? null))
  const sharedDate = dates.size === 1 ? open[0].scholarship_closes_on : null
  const row = (program: Program) => (
    <li
      key={`${program.qualification.code}:${program.scholarship_closes_on ?? ''}`}
      className="py-2 first:pt-0 last:pb-0"
    >
      <p className="m-0 text-12 leading-[1.5] font-medium text-ink">{program.qualification.name}</p>
      {!sharedDate && program.scholarship_closes_on && (
        <p className="m-0 mt-0.5 text-12 text-muted">
          {copy.scholarshipCloses(program.scholarship_closes_on)}
        </p>
      )}
    </li>
  )
  return (
    <div className="rounded-12 border border-border bg-panel p-3">
      <div className="mb-2 flex items-center gap-2 text-12 font-semibold text-good-ink">
        <Icon name="learn" size="1rem" />
        <span>{en.explore.results.scholarship}</span>
      </div>
      <ScholarshipSampleNote programs={open} />
      {sharedDate && (
        <p className="m-0 mt-2 text-12 font-medium text-ink">
          {copy.scholarshipCloses(sharedDate)}
        </p>
      )}
      {open.length > 1 && (
        <p className="m-0 mt-1 text-12 text-muted">
          {copy.scholarshipCount(new Set(open.map((p) => p.qualification.code)).size)}
        </p>
      )}
      <ul className="m-0 mt-3 list-none divide-y divide-border p-0">{open.slice(0, 3).map(row)}</ul>
      {open.length > 3 && (
        <details className="group mt-2 border-t border-border pt-2">
          <summary className="min-h-10 cursor-pointer rounded-6 py-2 text-12 font-semibold text-blue focus-visible:outline-3 focus-visible:outline-focus">
            <span className="group-open:hidden">{copy.moreScholarships(open.length - 3)}</span>
            <span className="hidden group-open:inline">{copy.fewerScholarships}</span>
          </summary>
          <ul className="m-0 max-h-52 list-none divide-y divide-border overflow-y-auto overscroll-contain p-0 pr-1">
            {open.slice(3).map(row)}
          </ul>
        </details>
      )}
    </div>
  )
}
