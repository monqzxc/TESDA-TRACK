import { useMutation } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { Button, Label, Text, TextArea, TextField, ToggleButton } from 'react-aria-components'
import { api } from '../../api/client.ts'
import { ApiError, detailMessage, unwrap } from '../../api/errors.ts'
import type { components } from '../../api/schema.d.ts'
import { failureMessage } from '../../auth/fields.tsx'
import { Icon } from '../../components/Icon.tsx'
import { useCopy } from '../../i18n/copy.ts'
import { cx } from '../../lib/style.ts'
import { button } from '../../styles/buttons.ts'
import type { Center } from '../training/centers.ts'

type Body = components['schemas']['VisitFeedbackCreate']
type Decision = NonNullable<Body['decision']>
type Reason = NonNullable<Body['reason']>
/** What the learner has answered so far, kept for the tab so a remount shows it again. */
type Answers = Pick<Body, 'rating' | 'decision' | 'reason'> & { id: string; done?: boolean }

export const COMMENT_MAX_LENGTH = 500
const FACES = ['😞', '🙁', '😐', '🙂', '😄'] as const
const DECISIONS: readonly Decision[] = ['yes', 'maybe', 'no']

const storageKey = (kind: string, key: string, code?: string) =>
  `tesda-track.visit-feedback:${JSON.stringify([kind, key, code])}`

function read(key: string): Answers | null {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? 'null') as Answers | null
  } catch {
    return null
  }
}

function write(key: string, answers: Answers) {
  try {
    sessionStorage.setItem(key, JSON.stringify(answers))
  } catch {
    // Blocked storage: the mounted card still has its answers.
  }
}

const choice =
  'cursor-pointer rounded-12 border border-border bg-surface text-navy transition-[background-color,border-color,transform] ' +
  'duration-150 data-hovered:border-hover-border data-hovered:bg-soft data-pressed:scale-95 ' +
  'data-selected:border-blue data-selected:bg-tint data-selected:text-blue data-focus-visible:outline-3 ' +
  'data-focus-visible:outline-focus data-disabled:cursor-progress motion-reduce:transition-none motion-reduce:data-pressed:transform-none'

/**
 * The last step of a search, under a center's route: how satisfied the learner is (one tap), whether they'll go and
 * why not, and an optional comment. Every tap is saved at once under one anonymous receipt, so an answer counts even
 * if the learner leaves before sending a comment.
 */
export function VisitFeedback(props: {
  center: Pick<Center, 'id' | 'kind' | 'name'>
  qualificationCode?: string
  routed: boolean
}) {
  const resultKey = props.center.id.slice(props.center.kind.length + 1)
  const key = storageKey(props.center.kind, resultKey, props.qualificationCode)
  return <VisitForm key={key} storage={key} resultKey={resultKey} {...props} />
}

function VisitForm({
  storage,
  resultKey,
  center,
  qualificationCode,
  routed,
}: {
  storage: string
  resultKey: string
  center: Pick<Center, 'kind' | 'name'>
  qualificationCode?: string
  routed: boolean
}) {
  const copy = useCopy().visitFeedback
  const unavailable = useCopy().suggestionFeedback.unavailable
  const ids = { rating: useId(), decision: useId(), reason: useId() }
  const [answers, setAnswers] = useState<Answers | null>(() => read(storage))
  const [comment, setComment] = useState('')
  const mutation = useMutation({
    mutationFn: async (body: Body) => {
      const result = await api.POST('/api/v1/feedback/visits', { body })
      if (result.response.status === 404 && detailMessage(result.error) === 'Not Found') {
        throw new ApiError({ message: unavailable, status: 404 })
      }
      await unwrap(Promise.resolve(result))
    },
  })

  const save = (change: Partial<Answers>, text?: string) => {
    const base = answers ?? { id: crypto.randomUUID(), rating: 0 }
    const next: Answers = { ...base, ...change }
    if (next.decision === 'yes') next.reason = null
    if (!next.rating) return
    setAnswers(next)
    mutation.mutate(
      {
        receipt: next.id,
        center_kind: center.kind,
        center_key: resultKey,
        ...(qualificationCode ? { qualification_code: qualificationCode } : {}),
        rating: next.rating,
        decision: next.decision ?? null,
        reason: next.reason ?? null,
        comment: text?.trim() ? text.trim() : null,
        routed,
      },
      // Kept for the tab only once saved, so a failed send never comes back as "Thank you".
      { onSuccess: () => write(storage, next) },
    )
  }

  if (answers?.done && !mutation.isPending && !mutation.isError) {
    return (
      <section
        aria-label={copy.heading}
        className="rounded-12 bg-good-bg px-3 py-2.5 text-13 font-semibold text-good-ink"
      >
        <p role="status" className="m-0 flex items-center gap-2">
          <Icon name="check" size="1rem" className="flex-none" />
          {copy.thanks}
        </p>
      </section>
    )
  }

  const rated = Boolean(answers?.rating)
  return (
    <section
      aria-label={copy.heading}
      className="flex flex-col gap-3 rounded-12 border border-border bg-panel p-3 text-13 text-ink"
    >
      <p className="m-0 flex items-center gap-1.5 text-14 font-bold text-navy">
        <Icon name="chat" size="1rem" className="flex-none text-blue" />
        {copy.heading}
      </p>

      <div className="flex flex-col gap-2">
        <span id={ids.rating} className="font-semibold text-navy">
          {copy.rating}
        </span>
        <div role="group" aria-labelledby={ids.rating} className="grid grid-cols-5 gap-1.5">
          {FACES.map((face, index) => (
            <ToggleButton
              key={face}
              aria-label={copy.ratings[index]}
              isSelected={answers?.rating === index + 1}
              onChange={() => save({ rating: index + 1 })}
              className={cx(
                choice,
                'flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5',
              )}
            >
              <span aria-hidden className="text-22 leading-none">
                {face}
              </span>
              <span aria-hidden className="text-[11px] leading-tight text-muted">
                {copy.ratings[index]}
              </span>
            </ToggleButton>
          ))}
        </div>
      </div>

      {rated && (
        <div className="flex flex-col gap-2">
          <span id={ids.decision} className="font-semibold text-navy">
            {copy.decision}
          </span>
          <div role="group" aria-labelledby={ids.decision} className="grid grid-cols-3 gap-1.5">
            {DECISIONS.map((decision) => (
              <ToggleButton
                key={decision}
                isSelected={answers?.decision === decision}
                onChange={() => save({ decision })}
                className={cx(choice, 'min-h-11 px-1 text-13 font-semibold')}
              >
                {copy.decisions[decision]}
              </ToggleButton>
            ))}
          </div>
        </div>
      )}

      {rated && (answers?.decision === 'maybe' || answers?.decision === 'no') && (
        <div className="flex flex-col gap-2">
          <span id={ids.reason} className="font-semibold text-navy">
            {copy.reason}
          </span>
          <div role="group" aria-labelledby={ids.reason} className="flex flex-wrap gap-1.5">
            {(Object.keys(copy.reasons) as Reason[]).map((reason) => (
              <ToggleButton
                key={reason}
                isSelected={answers.reason === reason}
                onChange={() => save({ reason: answers.reason === reason ? null : reason })}
                className={cx(choice, 'min-h-9 rounded-full px-3 text-13')}
              >
                {copy.reasons[reason]}
              </ToggleButton>
            ))}
          </div>
        </div>
      )}

      {rated && (
        <TextField
          className="flex flex-col gap-1.5"
          value={comment}
          onChange={setComment}
          maxLength={COMMENT_MAX_LENGTH}
        >
          <Label className="font-semibold text-navy">{copy.comment}</Label>
          <TextArea
            rows={3}
            className="w-full resize-y rounded-10 border border-hover-border bg-surface px-3 py-2 text-14 leading-normal text-navy data-focused:border-blue data-focused:outline-2 data-focused:outline-focus"
          />
          <Text slot="description" className="flex justify-between gap-2 text-12 text-muted">
            <span>{copy.commentHint}</span>
            <span aria-hidden>
              {comment.length}/{COMMENT_MAX_LENGTH}
            </span>
          </Text>
        </TextField>
      )}

      {rated && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            className={button({ variant: 'primary', height: 38, text: 13 })}
            isDisabled={mutation.isPending}
            onPress={() => save({ done: true }, comment)}
          >
            <Icon name="check" />
            {copy.send}
          </Button>
          {mutation.isSuccess && !answers?.done && (
            <span role="status" className="text-12 text-good-ink">
              {copy.saved}
            </span>
          )}
        </div>
      )}

      {mutation.isError && (
        <p role="alert" className="m-0 text-warn-ink">
          {failureMessage(mutation.error)}
        </p>
      )}
    </section>
  )
}
