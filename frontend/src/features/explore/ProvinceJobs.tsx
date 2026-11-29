import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from 'react-aria-components'
import type { Qualification } from '../../api/queries.ts'
import { Icon } from '../../components/Icon.tsx'
import { ModalDialog } from '../../components/ModalDialog.tsx'
import { useCopy } from '../../i18n/copy.ts'
import { cx } from '../../lib/style.ts'
import type { Center } from '../training/centers.ts'
import { travelTime } from '../training/format.ts'
import { latestDate, qualificationsForJob } from './aroundYou.ts'
import { AROUND_TOP, aroundJobsQuery, pesos, type AreaJob } from './demandApi.ts'
import { METRO_MANILA, estimateMinutes, offers, roundKm } from './explore.ts'
import { readable } from './jobDisplay.ts'
import type { Explore } from './useExplore.ts'

/** Nearest training for the search farther than this (km): the learner's own province's jobs are shown too. */
export const FAR_TRAINING_KM = 50

const focusRing =
  'outline-none data-focus-visible:outline-3 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus'

/** The learner's province: that of the nearest center to their location or typed place, as for a shared location. */
export function learnerProvince(centers: readonly Center[]): string | null {
  const nearest = centers.find(
    (center) => center.distanceKm !== null && (center.province || center.regionCode === 'NCR'),
  )
  return nearest ? (nearest.regionCode === 'NCR' ? METRO_MANILA : nearest.province) : null
}

/** The nearest training center for any of the codes, from centers sorted nearest first; null without distances. */
export function nearestTraining(centers: readonly Center[], codes: readonly string[]): Center | null {
  return (
    centers.find(
      (center) =>
        center.kind === 'training' &&
        center.distanceKm !== null &&
        codes.some((code) => offers(center, code)),
    ) ?? null
  )
}

function trip(center: Center, km: string): string {
  const minutes = estimateMinutes(center.distanceKm)
  return [
    center.distanceKm == null ? null : km.replace('{km}', String(roundKm(center.distanceKm))),
    minutes === null ? null : travelTime(minutes),
    center.city ?? center.province ?? null,
  ]
    .filter(Boolean)
    .join(' · ')
}

interface Card {
  job: AreaJob
  qualification: Qualification | null
  center: Center | null
}

/**
 * "Jobs posted in <province>": when the nearest training for the search is far, up to 3 job titles posted in the
 * learner's own province, each with its town, typical pay, linked qualification and that qualification's nearest
 * center. Hidden without a known place, while training is near, or when the province has no postings.
 */
export function ProvinceJobs({ explore }: { explore: Explore }) {
  const copy = useCopy().explore.provinceJobs
  const [open, setOpen] = useState<Card | null>(null)
  const centers = explore.allCenters
  const province = explore.reference ? learnerProvince(centers) : null
  const codes = explore.matches.map((match) => match.qualification.code)
  const nearest = nearestTraining(centers, codes)
  const far = nearest !== null && (nearest.distanceKm ?? 0) > FAR_TRAINING_KM
  const jobs = useQuery({
    ...aroundJobsQuery({ region: null, province }, null),
    enabled: Boolean(province && far),
  })
  if (!province || !far) return null
  const items = (jobs.data?.items ?? []).slice(0, AROUND_TOP)
  if (!items.length) return null
  const cards: Card[] = items.map((job) => {
    const qualification =
      qualificationsForJob(job.title, explore.catalog, job.linked_qualification ?? null)[0] ?? null
    return {
      job,
      qualification,
      center: qualification ? nearestTraining(centers, [qualification.code]) : null,
    }
  })
  const date = latestDate(jobs.data?.snapshot_dates ?? [])
  const openCenters = open?.qualification
    ? centers.filter((center) => offers(center, open.qualification!.code)).slice(0, 10)
    : []
  return (
    <section aria-label={copy.heading(province)} className="grid gap-2">
      <h3 className="m-0 text-14 font-bold text-navy">{copy.heading(province)}</h3>
      <ul className="m-0 grid list-none gap-2 p-0">
        {cards.map((card) => {
          const town = card.job.localities[0] ?? null
          const pay = card.job.salary_median != null ? copy.pay(pesos(card.job.salary_median)) : null
          return (
            <li key={card.job.title}>
              <Button
                onPress={() => setOpen(card)}
                isDisabled={!card.qualification}
                className={cx(
                  'grid w-full cursor-pointer gap-0.5 rounded-12 border border-border bg-surface p-3 text-left text-13 text-ink data-hovered:bg-soft data-disabled:cursor-default',
                  focusRing,
                )}
              >
                <span className="font-semibold text-navy">{readable(card.job.title)}</span>
                <span className="text-muted">{[town, pay].filter(Boolean).join(' · ')}</span>
                {card.qualification && (
                  <span>{copy.linked(card.qualification.name)}</span>
                )}
                {card.center && (
                  <span className="text-muted">
                    {copy.nearest(card.center.name, trip(card.center, copy.km))}
                  </span>
                )}
              </Button>
            </li>
          )
        })}
      </ul>
      <p className="m-0 text-12 text-muted">{date ? copy.source(date) : copy.sourceUndated}</p>
      <ModalDialog
        isOpen={open !== null}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
        title={open?.qualification?.name ?? ''}
        closeLabel={copy.close}
        wide
        before={
          <Button
            onPress={() => setOpen(null)}
            className={cx(
              '-mt-1 mb-2 -ml-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-8 border-0 bg-transparent px-2 text-13 font-semibold text-blue data-hovered:bg-soft',
              focusRing,
            )}
          >
            <Icon name="arrowLeft" size={15} className="shrink-0" />
            <span>{copy.back}</span>
          </Button>
        }
      >
        {openCenters.length ? (
          <ul className="m-0 grid list-none gap-2 p-0">
            {openCenters.map((center) => (
              <li key={center.id} className="grid gap-0.5 text-14">
                <span className="font-semibold text-navy">{center.name}</span>
                <span className="text-13 text-muted">{trip(center, copy.km)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-14 text-muted">{copy.noCenters}</p>
        )}
      </ModalDialog>
    </section>
  )
}
