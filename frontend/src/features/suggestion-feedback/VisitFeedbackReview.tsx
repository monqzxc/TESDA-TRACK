import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from 'react-aria-components'
import { api } from '../../api/client.ts'
import { ApiError, unwrap } from '../../api/errors.ts'
import { failureMessage } from '../../auth/fields.tsx'
import { useAuth } from '../../auth/useAuth.ts'
import { en } from '../../copy/en.ts'
import { button } from '../../styles/buttons.ts'

const PAGE_SIZE = 25
// The reviewer's page is in English, like the reports above it.
const copy = en.visitFeedback
const FACES = ['😞', '🙁', '😐', '🙂', '😄']

const stat = 'flex flex-col gap-0.5 rounded-12 bg-panel px-3 py-2'

/** The named AI owner's view of end-of-search feedback: totals, the most-answered centers, and the latest answers. */
export function VisitFeedbackReview() {
  const { learner } = useAuth()
  const [offset, setOffset] = useState(0)
  const visits = useQuery({
    queryKey: ['visit-feedback', learner?.id, offset],
    queryFn: ({ signal }) =>
      unwrap(api.GET('/api/v1/feedback/visits', { params: { query: { offset } }, signal })),
    enabled: Boolean(learner),
    retry: false,
    gcTime: 0,
  })
  if (!learner) return null
  const forbidden = visits.error instanceof ApiError && visits.error.status === 403
  const summary = visits.data?.summary

  return (
    <section
      aria-labelledby="visit-feedback-heading"
      className="mt-4 rounded-18 border border-border bg-surface p-5 max-xs:p-4"
    >
      <h2 id="visit-feedback-heading" className="m-0 text-20 text-navy">
        Center visit feedback
      </h2>
      <p className="text-14 text-muted">
        Asked under a center’s route: how satisfied the learner was, whether they’ll go, and any
        comment. Anonymous.
      </p>
      {visits.isPending && <p role="status">Loading feedback…</p>}
      {visits.isError && (
        <div role="alert">
          <p>{failureMessage(visits.error)}</p>
          {!forbidden && (
            <Button className={button()} onPress={() => void visits.refetch()}>
              Retry
            </Button>
          )}
        </div>
      )}
      {summary && visits.data && (
        <>
          <dl className="m-0 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className={stat}>
              <dt className="text-12 text-muted">Answers</dt>
              <dd className="m-0 text-20 font-bold text-navy">{summary.answers}</dd>
            </div>
            <div className={stat}>
              <dt className="text-12 text-muted">Average rating</dt>
              <dd className="m-0 text-20 font-bold text-navy">
                {summary.average_rating === null ? '—' : `${summary.average_rating} / 5`}
              </dd>
            </div>
            <div className={stat}>
              <dt className="text-12 text-muted">Will go · maybe · no</dt>
              <dd className="m-0 text-20 font-bold text-navy">
                {summary.decisions.yes ?? 0} · {summary.decisions.maybe ?? 0} ·{' '}
                {summary.decisions.no ?? 0}
              </dd>
            </div>
            <div className={stat}>
              <dt className="text-12 text-muted">Comments</dt>
              <dd className="m-0 text-20 font-bold text-navy">{summary.comments}</dd>
            </div>
          </dl>

          {Object.values(summary.reasons).some(Boolean) && (
            <>
              <h3 className="mt-4 mb-1 text-16 text-navy">Why not (maybe or no)</h3>
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                {Object.entries(summary.reasons).map(([reason, count]) => (
                  <li key={reason} className="rounded-full bg-chip px-3 py-1 text-13 text-ink">
                    {copy.reasons[reason as keyof typeof copy.reasons]}: <b>{count}</b>
                  </li>
                ))}
              </ul>
            </>
          )}

          {summary.centers.length > 0 && (
            <>
              <h3 className="mt-4 mb-1 text-16 text-navy">Most-answered centers</h3>
              <table className="w-full border-collapse text-13">
                <thead>
                  <tr className="text-left text-muted">
                    <th className="py-1 font-semibold">Center</th>
                    <th className="py-1 font-semibold">Answers</th>
                    <th className="py-1 font-semibold">Average</th>
                    <th className="py-1 font-semibold">Will go</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.centers.map((center) => (
                    <tr
                      key={`${center.center_kind}:${center.center_key}`}
                      className="border-t border-rule"
                    >
                      <td className="py-1.5 wrap-anywhere text-ink">
                        {center.center_name}{' '}
                        <span className="text-muted">({center.center_kind})</span>
                      </td>
                      <td className="py-1.5">{center.answers}</td>
                      <td className="py-1.5">{center.average_rating}</td>
                      <td className="py-1.5">{center.going}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <h3 className="mt-4 mb-1 text-16 text-navy">Latest answers</h3>
          {visits.data.entries.length === 0 && <p>No feedback on this page.</p>}
          <ul className="m-0 list-none p-0">
            {visits.data.entries.map((entry) => (
              <li key={entry.receipt} className="border-t border-rule py-3">
                <p className="m-0 text-15 font-semibold wrap-anywhere text-navy">
                  <span aria-label={`${entry.rating} out of 5`}>{FACES[entry.rating - 1]}</span>{' '}
                  {entry.center_name}
                </p>
                <p className="my-1 text-14 text-ink">
                  {copy.ratings[entry.rating - 1]}
                  {entry.decision && ` · ${copy.decisions[entry.decision]}`}
                  {entry.reason && ` · ${copy.reasons[entry.reason]}`}
                </p>
                {entry.comment && (
                  <p className="my-1 text-14 wrap-anywhere text-ink italic">“{entry.comment}”</p>
                )}
                <p className="my-1 text-13 text-muted">
                  {[
                    entry.center_kind,
                    entry.qualification_code,
                    entry.signed_in ? 'signed in' : 'guest',
                    new Date(entry.updated_at).toLocaleString(),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {offset > 0 && (
              <Button className={button()} onPress={() => setOffset(offset - PAGE_SIZE)}>
                Previous
              </Button>
            )}
            {visits.data.entries.length === PAGE_SIZE && (
              <Button className={button()} onPress={() => setOffset(offset + PAGE_SIZE)}>
                Next
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  )
}
