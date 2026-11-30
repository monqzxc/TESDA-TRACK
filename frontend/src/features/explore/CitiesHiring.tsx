import { useQuery } from '@tanstack/react-query'
import { useCopy } from '../../i18n/copy.ts'
import { latestDate } from './aroundYou.ts'
import type { components } from '../../api/schema.d.ts'
import { cx } from '../../lib/style.ts'
import type { Point } from '../training/centers.ts'
import { areaJobsQuery, jobPostingsQuery, pesos, type AroundArea } from './demandApi.ts'
import { groupByCity, hiringCities } from './hiringCities.ts'
import { readable } from './jobDisplay.ts'

type AreaCity = components['schemas']['AreaCity']

/** Fewer records say nothing about an area's cities (US-0026 AC5). */
const MIN_POSTINGS = 3

interface CitiesProps {
  cities: AreaCity[]
  dates: string[]
  /** The job or qualification the postings are for. */
  job: string
  /** The area, for the list's accessible name; none for the whole country. */
  area?: string
  from: Point | null | undefined
  className?: string
}

/**
 * The cities hiring for a qualification in one area in demand (US-0026), from the reviewed postings behind its count.
 * Nothing for an area with fewer than three postings, or while an older API doesn't list cities.
 */
export function QualificationCities({
  code,
  region,
  ...rest
}: { code: string | null | undefined; region: string } & Omit<CitiesProps, 'cities' | 'dates'>) {
  const { data } = useQuery({
    ...areaJobsQuery(region, null, code ?? null),
    enabled: Boolean(code),
  })
  if (!data?.cities?.length || data.posting_count < MIN_POSTINGS) return null
  return <Cities cities={data.cities} dates={data.snapshot_dates} {...rest} />
}

/** The same for a job by its exact title, from that title's own posting records. */
export function JobCities({
  title,
  place,
  ...rest
}: { title: string; place: AroundArea } & Omit<CitiesProps, 'cities' | 'dates' | 'job'>) {
  const { data } = useQuery({
    ...jobPostingsQuery(title, place),
    enabled: Boolean(title.trim()),
  })
  // Counts of part of the records would be wrong, so none are shown.
  if (!data || data.total < MIN_POSTINGS || data.items.length < data.total) return null
  const cities = groupByCity(data.items)
  if (!cities.length) return null
  const dates = data.items.flatMap((item) => item.observed_on ?? [])
  return <Cities cities={cities} dates={dates} job={readable(data.items[0]!.title)} {...rest} />
}

/** The busiest cities first, with the pay their postings state and how far they are. */
function Cities({ cities, dates, job, area, from, className }: CitiesProps) {
  const copy = useCopy().explore.skillList.work.cities
  const { shown, more } = hiringCities(cities, from)
  const date = latestDate(dates)
  return (
    <section
      aria-label={area ? copy.label(job, area) : copy.heading(job)}
      className={cx('flex flex-col gap-1', className)}
    >
      <p className="m-0 text-11 font-bold text-muted">{copy.heading(job)}</p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {shown.map((city) => (
          <li
            key={city.locality}
            className="flex flex-wrap items-baseline justify-between gap-x-3 text-12 leading-[1.4]"
          >
            <span className="min-w-0 font-semibold text-ink">{city.name}</span>
            <span className="text-11 text-muted sm:whitespace-nowrap">
              {[
                copy.postings(city.postings),
                city.pay !== null && copy.pay(pesos(city.pay)),
                city.km !== null && copy.km(city.km),
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 text-11 text-muted">
        {more > 0 && <span className="font-semibold">{copy.more(more)} · </span>}
        {date ? copy.source(date) : copy.sourceUndated}
      </p>
    </section>
  )
}
