import { useQuery } from '@tanstack/react-query'
import { useHref } from 'react-router'
import { Icon } from '../../components/Icon.tsx'
import { useCopy } from '../../i18n/copy.ts'
import { cx } from '../../lib/style.ts'
import { jobPostingPath } from '../../paths.ts'
import { button } from '../../styles/buttons.ts'
import { areaJobsQuery, jobPostingsQuery } from './demandApi.ts'
import { findJobsUrl } from './explore.ts'
import type { Explore } from './useExplore.ts'

/**
 * "Find Jobs on TSP" for the qualification in focus and the area being looked at (Card 5), in a new tab so the
 * learner keeps their place here (AC3). It opens TSP Find Jobs when the deployment has set its address. Until then
 * it opens our own page for the top posting matching the skill in that area, so the button is never dead.
 */
export function FindJobs({ explore }: { explore: Explore }) {
  const copy = useCopy().explore.outlook.findJobs
  const code = explore.demandCode
  const region = explore.demandRegion ?? explore.homeRegion
  const area = region ? (explore.regions.find((r) => r.code === region)?.name ?? null) : null
  const skill =
    explore.matches.find((match) => match.qualification.code === code)?.qualification.name ??
    explore.matches[0]?.qualification.name ??
    null
  const tsp = findJobsUrl(explore.config, skill, area)

  // Fallback: the skill's top job title in the area, then that title's newest posting there.
  const jobs = useQuery({ ...areaJobsQuery(region, null, code), enabled: !tsp && Boolean(code) })
  const title = jobs.data?.items[0]?.title ?? null
  const postings = useQuery({
    ...jobPostingsQuery(title ?? '', { region, province: null }),
    enabled: !tsp && Boolean(title),
  })
  const id = postings.data?.items[0]?.job_id ?? null
  const local = useHref(id ? jobPostingPath(id) : '.')

  const href = tsp ?? (id ? local : null)
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel={tsp ? 'noopener noreferrer external' : 'noopener noreferrer'}
      aria-label={copy.for(skill, area)}
      className={cx(
        button({ variant: 'secondary', height: 36, snug: true }),
        'flex-none self-start no-underline',
      )}
    >
      <Icon name="briefcase" />
      {copy.label}
      <Icon name="external" />
    </a>
  )
}
