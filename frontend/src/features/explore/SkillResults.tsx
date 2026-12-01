import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, ToggleButton } from 'react-aria-components'
import { Link, useLocation } from 'react-router'
import { useQualifications } from '../../api/queries.ts'
import { HoverInfo } from '../../components/HoverInfo.tsx'
import { Icon, type IconName } from '../../components/Icon.tsx'
import { ModalDialog } from '../../components/ModalDialog.tsx'
import { useCopy } from '../../i18n/copy.ts'
import { ncLevel } from '../../lib/qualifications.ts'
import { cx } from '../../lib/style.ts'
import { paths } from '../../paths.ts'
import { button } from '../../styles/buttons.ts'
import type { Match } from '../finder/api.ts'
import { qualificationHref } from '../library/QualificationCard.tsx'
import type { CenterKind } from '../training/address.ts'
import { friendlyDay, type Center } from '../training/centers.ts'
import type { View } from './ExplorePage.tsx'
import { travelTime } from '../training/format.ts'
import { countedCenters, estimateMinutes, offers, roundKm, strength } from './explore.ts'
import { NoCenterSuggestion } from './NoCenterSuggestion.tsx'
import { JobCities, QualificationCities } from './CitiesHiring.tsx'
import { FindJobs } from './FindJobs.tsx'
import { ProvinceJobs } from './ProvinceJobs.tsx'
import { readable } from './jobDisplay.ts'
import type { AreaOutlook, Outlook } from './outlookApi.ts'
import type { Explore } from './useExplore.ts'

// The classic panel after a search (the UI/UX team's layout, 2026-11-27): the skills the search was read as, the
// view pills, Best for you (the top place in demand, training center and assessment center, each in its own color,
// with the full analysis one press away), then one section per kind of center (each qualification with its nearest
// center), centers that do both, and where the skills are in demand. Small type, so the whole answer fits a scroll
// or two.

/** At most this many qualifications per section, and this many places hiring. */
const PER_SECTION = 3
// A qualification's list shows its nearest few, and opens to this many.
const SHOWN_CENTERS = 3
const MAX_RANKED = 20
const PLACES = 4
const MAX_SKILLS = 6
/** Skills shown before "+N more": the search's own words come first, so these are the ones the learner typed. */
const FOLDED_SKILLS = 3
/** Training and assessment sites this close (km) are one place. */
const SAME_PLACE_KM = 0.15
/** Fewer records say nothing about demand (MIN_RECORDS in qualification_outlook.py). */
const MIN_RECORDS = 3

const REASON_PREFIXES = [/^Matched your words:\s*/i, /^Matched \d+ of your \d+ skills or jobs:\s*/i]

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * The skills the search was read as: the matched qualifications' competencies the server picked (those the words name,
 * then CORE units). Without them, a skills search's own terms, the goal reading's skills, and the words each match was
 * found by. Never the qualifications themselves.
 */
export function skillTerms(explore: Pick<Explore, 'search'>): string[] {
  const result = explore.search?.result
  if (!result) return []
  if (result.skills?.length) return result.skills.slice(0, MAX_SKILLS)
  const fromReasons = result.matches.flatMap((match) => {
    const prefix = REASON_PREFIXES.find((pattern) => pattern.test(match.reason))
    return prefix ? match.reason.replace(prefix, '').split(',') : []
  })
  const all = [
    ...(result.search?.terms ?? []),
    ...(result.profile.existing_skills ?? []),
    ...fromReasons,
  ]
  const seen = new Set<string>()
  const terms: string[] = []
  for (const raw of all) {
    const term = raw.trim().replace(/\.$/, '')
    const key = term.toLowerCase()
    if (!term || seen.has(key)) continue
    seen.add(key)
    terms.push(capital(term))
  }
  return terms.slice(0, MAX_SKILLS)
}

const nearestFirst = (a: Center, b: Center) =>
  (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) || a.name.localeCompare(b.name)

const samePlace = (a: Center, b: Center) => {
  if (a.name.trim().toLowerCase() === b.name.trim().toLowerCase()) return true
  if (a.latitude === null || a.longitude === null || b.latitude === null || b.longitude === null)
    return false
  // Close enough for an equirectangular estimate.
  const dx = (a.longitude - b.longitude) * Math.cos((a.latitude * Math.PI) / 180) * 111.32
  const dy = (a.latitude - b.latitude) * 110.57
  return Math.hypot(dx, dy) <= SAME_PLACE_KM
}

interface Row {
  match: Match
  center: Center | null
  /** Every center of the kind listing it, nearest first: within the learner's range when there is a place. */
  ranked?: Center[]
  /** The nearest available options are all beyond this selected range. */
  outsideRange?: number
}

/**
 * Each qualification with its centers of the kind, nearest first (QA-2026-11-28-NEW2, US-0011 AC1): within the range
 * when there is a place, or all of them while none is in range. Strongest first; those without one are left out.
 */
function rowsFor(
  kind: CenterKind,
  matches: readonly Match[],
  centers: readonly Center[],
  rangeKm = Infinity,
  hasPlace = false,
): Row[] {
  return matches
    .map((match) => {
      const listed = centers
        .filter((center) => center.kind === kind && offers(center, match.qualification.code))
        .sort(nearestFirst)
      const near = countedCenters(listed, hasPlace, rangeKm)
      const ranked = (near.length ? near : listed).slice(0, MAX_RANKED)
      return {
        match,
        center: ranked[0] ?? null,
        ranked,
        outsideRange:
          hasPlace && Number.isFinite(rangeKm) && !near.length && listed.length
            ? rangeKm
            : undefined,
      }
    })
    .filter((row) => row.center !== null)
    .slice(0, PER_SECTION)
}

/**
 * The centers Best for you names: the first of the training list and of the assessment list. None without a place to
 * measure from, when no center is called best.
 */
export function bestPicks(
  explore: Pick<Explore, 'matches' | 'centers' | 'rangeKm' | 'reference'>,
): { training?: Center; assessment?: Center } {
  if (!explore.reference) return {}
  const first = (kind: CenterKind) =>
    rowsFor(kind, explore.matches, explore.centers, explore.rangeKm, true)[0]?.center ?? undefined
  return { training: first('training'), assessment: first('assessment') }
}

/** With the skills list and a search, the map's starred centers are the list's own picks, so the two always agree. */
export function useListPicks(explore: Explore, list: boolean): Explore {
  const { matches, centers, rangeKm, reference, search } = explore
  const recommendedIds = useMemo(() => {
    if (!list || !search) return null
    const { training, assessment } = bestPicks({ matches, centers, rangeKm, reference })
    return [training, assessment].flatMap((center) => (center ? [center.id] : []))
  }, [list, search, matches, centers, rangeKm, reference])
  return recommendedIds ? { ...explore, recommendedIds } : explore
}

/** Qualifications a learner can both train for and be assessed in at one place: the training site of that place. */
function bothRows(matches: readonly Match[], centers: readonly Center[]): Row[] {
  const rows: Row[] = []
  for (const match of matches) {
    const code = match.qualification.code
    const training = centers.filter((c) => c.kind === 'training' && offers(c, code))
    const assessment = centers.filter((c) => c.kind === 'assessment' && offers(c, code))
    const both = training.filter((t) => assessment.some((a) => samePlace(t, a))).sort(nearestFirst)
    if (both[0]) rows.push({ match, center: both[0] })
    if (rows.length === PER_SECTION) break
  }
  return rows
}

/** The skills the search was read as, as plain chips above the view pills. */
export function SkillChips({ explore, className }: { explore: Explore; className?: string }) {
  const copy = useCopy().explore.skillList
  const terms = skillTerms(explore)
  // Opened for one search only: a new search starts folded again.
  const [openFor, setOpenFor] = useState<string | null>(null)
  if (!terms.length) return null
  const key = terms.join('|')
  const open = openFor === key
  const hidden = terms.length - FOLDED_SKILLS
  const shown = open || hidden <= 0 ? terms : terms.slice(0, FOLDED_SKILLS)
  const chip = 'rounded-full px-2.5 py-1 text-12 leading-tight font-semibold'
  return (
    <div className={cx('pointer-events-auto flex min-w-0 flex-col gap-1.5', className)}>
      <p className="m-0 text-12 text-muted">{copy.readAs}</p>
      {/* Folded, one row that never wraps: long names shrink to an ellipsis, the full name on hover. Opened, every
          name in full. */}
      <ul
        className={cx(
          'm-0 flex list-none gap-1.5 p-0',
          open ? 'flex-wrap' : 'min-w-0 flex-nowrap overflow-hidden',
        )}
      >
        {shown.map((term) => (
          <li
            key={term}
            title={open ? undefined : term}
            className={cx(
              chip,
              'bg-chip text-navy',
              !open && 'max-w-[12rem] min-w-0 shrink truncate whitespace-nowrap',
            )}
          >
            {term}
          </li>
        ))}
        {hidden > 0 && (
          <li className="flex-none">
            <Button
              aria-expanded={open}
              aria-label={open ? copy.fewerSkillsLabel : copy.moreSkillsLabel(hidden)}
              onPress={() => setOpenFor(open ? null : key)}
              className={cx(
                chip,
                'cursor-pointer border border-border bg-surface whitespace-nowrap text-blue',
                'transition-colors duration-150 data-hovered:border-navy',
                'data-focus-visible:outline-3 data-focus-visible:outline-focus',
              )}
            >
              {open ? copy.fewerSkills : copy.moreSkills(hidden)}
            </Button>
          </li>
        )}
      </ul>
    </div>
  )
}

/** All | Assess | Train | Demand, as pills. */
export function ViewPills({ view, onView }: { view: View; onView: (view: View) => void }) {
  const en = useCopy().explore
  const pills: { view: View; label: string }[] = [
    { view: 'all', label: en.results.tabs.all },
    { view: 'assessment', label: en.results.tabs.assess },
    { view: 'training', label: en.results.tabs.train },
    { view: 'demand', label: en.results.tabs.demand },
  ]
  return (
    <div role="group" aria-label={en.skillList.views} className="flex flex-wrap gap-1.5">
      {pills.map((pill) => (
        <ToggleButton
          key={pill.view}
          isSelected={view === pill.view}
          onChange={() => onView(pill.view)}
          className={cx(
            'inline-flex min-h-9 cursor-pointer items-center rounded-full border border-border bg-surface px-3.5 text-13 font-semibold text-navy',
            'transition-colors duration-150 data-hovered:border-navy',
            'data-selected:border-fill data-selected:bg-fill data-selected:text-white',
            'data-focus-visible:outline-3 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus',
          )}
        >
          {pill.label}
        </ToggleButton>
      ))}
    </div>
  )
}

// Each kind keeps one color everywhere: blue to train, teal to be assessed, amber where the work is. `card` is a
// whole Best for you card in that color.
const sectionTone = {
  training: { icon: 'lightbulb', ink: 'text-blue', box: 'bg-tint', card: 'bg-tint border-blue/30' },
  assessment: {
    icon: 'award',
    ink: 'text-teal',
    box: 'bg-good-bg',
    card: 'bg-good-bg border-teal/35',
  },
  both: { icon: 'learn', ink: 'text-teal', box: 'bg-soft', card: 'bg-soft border-border' },
  work: {
    icon: 'briefcase',
    ink: 'text-[#b45309]',
    box: 'bg-warn-bg',
    card: 'bg-warn-bg border-[#b45309]/35',
  },
  best: { icon: 'thumbUp', ink: 'text-blue', box: 'bg-tint', card: 'bg-tint border-blue/30' },
} as const

/** A Best for you card, lifted off the page a little. */
const pickCard = 'shadow-[0_2px_10px_-4px_rgb(var(--track-shadow-rgb)/0.28)]'

function SectionHead({
  tone,
  heading,
  note,
}: {
  tone: keyof typeof sectionTone
  heading: string
  note: string
}) {
  const { icon, ink } = sectionTone[tone]
  return (
    <div className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className={cx('mt-0.5 grid size-7 flex-none place-items-center rounded-full bg-soft', ink)}
      >
        <Icon name={icon as IconName} size="0.95rem" />
      </span>
      <div className="min-w-0">
        <h3 className="m-0 text-14 leading-[1.35] font-bold text-navy">{heading}</h3>
        <p className="m-0 mt-0.5 text-12 leading-[1.45] text-muted">{note}</p>
      </div>
    </div>
  )
}

/** A Best for you card's first line: what the pick is, in its kind's color. */
function PickLabel({ tone, label }: { tone: keyof typeof sectionTone; label: string }) {
  const { icon, ink } = sectionTone[tone]
  return (
    <span
      className={cx(
        'mb-1 flex items-center gap-1 text-11 font-bold tracking-[0.04em] uppercase',
        ink,
      )}
    >
      <Icon name={icon as IconName} size="0.8rem" />
      {label}
    </span>
  )
}

const strengthTag = {
  strong: 'bg-tint text-blue',
  good: 'bg-good-bg text-good-ink',
  weak: 'bg-chip text-muted',
} as const
const strengthOnCard = {
  strong: 'bg-surface text-blue',
  good: 'bg-surface text-good-ink',
  weak: 'bg-surface text-muted',
} as const

/** One center in a qualification's list: its name, then distance, travel time and town (US-0011 AC2). */
function CenterEntry({
  center,
  code,
  tone,
  rank,
  boxed,
  highlighted,
  onSelect,
}: {
  center: Center
  code: string
  tone: 'training' | 'assessment' | 'both'
  /** Its place in the ranked list, from 1; none for a single pick. */
  rank?: number
  boxed: string
  highlighted: boolean
  onSelect: (id: string, code: string) => void
}) {
  const copy = useCopy().explore.skillList
  const ref = useRef<HTMLButtonElement>(null)
  // Back from the pin picked on the map, its entry is marked and brought into view (US-0014 AC2).
  useEffect(() => {
    if (highlighted) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [highlighted])
  const town = center.city ?? center.province ?? center.region
  const km = center.distanceKm == null ? null : roundKm(center.distanceKm)
  const minutes = estimateMinutes(center.distanceKm)
  const trip = [
    km === null ? null : `${km} km`,
    minutes === null ? null : copy.about(travelTime(minutes)),
    town || null,
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <Button
      ref={ref}
      onPress={() => onSelect(center.id, code)}
      aria-current={highlighted || undefined}
      className={cx(
        'flex w-full cursor-pointer items-start gap-2 rounded-8 border-0 px-2 py-1.5 text-left',
        boxed,
        highlighted && 'ring-2 ring-navy ring-inset',
        'transition-colors duration-150 data-hovered:bg-soft',
        'data-focus-visible:outline-3 data-focus-visible:outline-focus',
      )}
    >
      {rank === undefined ? (
        <Icon name="pin" size="0.9rem" className={cx('mt-0.5 flex-none', sectionTone[tone].ink)} />
      ) : (
        <span
          aria-hidden="true"
          className={cx(
            'mt-px grid size-4.5 flex-none place-items-center rounded-full text-[0.625rem] font-bold tabular-nums',
            rank === 1 ? 'bg-navy text-surface' : 'bg-chip text-muted',
          )}
        >
          {rank}
        </span>
      )}
      <span className="min-w-0">
        <span className="block text-12 leading-[1.35] font-semibold text-navy">{center.name}</span>
        {trip && <span className="block text-11 text-muted">{trip}</span>}
      </span>
    </Button>
  )
}

function QualificationRow({
  row,
  tone,
  first,
  pick,
  highlightId = null,
  today,
  onSelect,
}: {
  row: Row
  tone: 'training' | 'assessment' | 'both'
  first: boolean
  /** In Best for you: what the pick is, over the card, and the whole card in its kind's color. */
  pick?: string
  /** The center last opened from the list or the map: its entry is marked. */
  highlightId?: string | null
  /** In Best for you: today, so the (i) preview can name the next start date. */
  today?: string
  onSelect: (id: string, code: string) => void
}) {
  const en = useCopy()
  const copy = en.explore.skillList
  const { match, center } = row
  const level = strength(match)
  const code = match.qualification.code
  // In a section (not a pick), the qualification's centers as a ranked list, nearest first (US-0011 AC1).
  const ranked = !pick && row.ranked && row.ranked.length > 1 ? row.ranked : null
  const highlightAt = ranked ? ranked.findIndex((item) => item.id === highlightId) : -1
  const [open, setOpen] = useState(false)
  const expanded = open || highlightAt >= SHOWN_CENTERS
  const shown = ranked ? (expanded ? ranked : ranked.slice(0, SHOWN_CENTERS)) : []
  return (
    <li
      className={cx(
        'rounded-12 border p-2.5',
        pick ? [pickCard, sectionTone[tone].card].join(' ') : 'border-border bg-surface',
      )}
    >
      {pick && (
        // The (i) that previews why this pick fits sits at the end of its label, so the name keeps its lines.
        <div className="flex items-start justify-between gap-2">
          <PickLabel
            tone={tone}
            label={
              row.outsideRange === undefined
                ? pick
                : en.explore.ranked.reasons.outside(row.outsideRange)
            }
          />
          {today && tone !== 'both' && (
            <span className="-mt-1 -mr-1 flex-none">
              <QualificationPreview kind={tone} row={row} today={today} />
            </span>
          )}
        </div>
      )}
      <div className="flex items-start justify-between gap-2">
        <p className="m-0 min-w-0 text-13 leading-[1.35] font-bold text-navy">
          {match.qualification.name}
        </p>
        <span
          className={cx(
            'flex-none rounded-full px-2 py-0.5 text-11 font-semibold whitespace-nowrap',
            // On a colored card the tag sits on white, so it doesn't fade into the card.
            pick ? strengthOnCard[level] : strengthTag[level],
          )}
        >
          {copy.strength[level]}
        </span>
      </div>
      {match.reason && (
        <p className="m-0 mt-0.5 text-12 leading-[1.4] text-muted">{match.reason}</p>
      )}
      {row.outsideRange !== undefined && center?.distanceKm != null && (
        <p
          role="status"
          className="m-0 mt-2 rounded-8 bg-warn-bg p-2 text-12 leading-[1.45] text-ink"
        >
          {en.explore.results.noneNear(row.outsideRange, roundKm(center.distanceKm))}
        </p>
      )}
      {ranked ? (
        <>
          <ol
            aria-label={copy.rankedLabel(match.qualification.name)}
            className="m-0 mt-2 flex list-none flex-col gap-0.5 p-0"
          >
            {shown.map((item, index) => (
              <li key={item.id}>
                <CenterEntry
                  center={item}
                  code={code}
                  tone={tone}
                  rank={index + 1}
                  boxed={index === 0 && first ? sectionTone[tone].box : 'bg-transparent'}
                  highlighted={item.id === highlightId}
                  onSelect={onSelect}
                />
              </li>
            ))}
          </ol>
          {ranked.length > SHOWN_CENTERS && highlightAt < SHOWN_CENTERS && (
            <Button
              onPress={() => setOpen(!open)}
              aria-expanded={open}
              className="mt-1 cursor-pointer rounded-8 border-0 bg-transparent px-2 py-1 text-12 font-semibold text-blue data-focus-visible:outline-3 data-focus-visible:outline-focus data-hovered:underline"
            >
              {open ? copy.fewerCenters : copy.moreCenters(ranked.length - SHOWN_CENTERS)}
            </Button>
          )}
        </>
      ) : center ? (
        <div className="mt-2">
          <CenterEntry
            center={center}
            code={code}
            tone={tone}
            boxed={pick ? 'bg-surface' : first ? sectionTone[tone].box : 'bg-transparent'}
            highlighted={!pick && center.id === highlightId}
            onSelect={onSelect}
          />
        </div>
      ) : (
        <p className="m-0 mt-1.5 text-12 text-muted">{copy.none}</p>
      )}
    </li>
  )
}

/**
 * What a match was found by: the learner's own words ("Matched your words: truck") or their skills or jobs ("Matched 2
 * of your 2 skills or jobs: welding, metal cutting"), without the prefix. Null when the reason names neither.
 */
function matchedBy(reason: string): { by: 'words' | 'skills'; text: string } | null {
  const [words, skills] = REASON_PREFIXES
  const by = words.test(reason) ? 'words' : skills.test(reason) ? 'skills' : null
  const text =
    by &&
    reason
      .replace(by === 'words' ? words : skills, '')
      .trim()
      .replace(/\.$/, '')
  return by && text ? { by, text } : null
}

/**
 * The (i) beside a Best for you pick: why it fits (the skills it matched and how well), what the center says it
 * teaches, the nearest center with its next start or schedule, the jobs it leads to, its level, and the way into the
 * Qualification Library. Every line comes from records already on the page; a line without its fact is left out.
 */
function QualificationPreview({ kind, row, today }: { kind: CenterKind; row: Row; today: string }) {
  const en = useCopy()
  const all = en.explore.skillList
  const copy = all.best.preview
  const why = all.best.why
  const { pathname } = useLocation()
  const catalog = useQualifications().data
  const { match, center } = row
  const code = match.qualification.code
  const entry = catalog?.find((q) => q.code === code)
  const level = all.strength[strength(match)].toLowerCase()
  const found = matchedBy(match.reason)
  const lines: string[] = [
    found
      ? copy[found.by](found.text, level)
      : match.reason
        ? copy.reason(match.reason.replace(/\.$/, ''), level)
        : copy.plain(level),
  ]
  if (center) {
    const programs =
      kind === 'training' ? center.programs.filter((p) => p.qualification.code === code) : []
    const about = programs.find((p) => p.description)?.description
    if (about) lines.push(about)
    const town = center.city ?? center.province ?? center.region
    const km = center.distanceKm == null ? null : `${roundKm(center.distanceKm)} km`
    const place = [center.name, km, town].filter(Boolean).join(' · ')
    lines.push(kind === 'training' ? copy.train(place) : copy.assess(place))
    if (kind === 'training') {
      const next = programs
        .map((p) => p.start_date)
        .filter((day): day is string => Boolean(day && day >= today))
        .sort()[0]
      if (next) lines.push(why.starts(friendlyDay(next, today)))
      if (programs.some((p) => p.scholarship_open)) lines.push(why.scholarship)
    } else {
      const next = center.schedules
        .filter(
          (s) =>
            s.qualification.code === code &&
            s.status === 'open' &&
            s.scheduled_at.slice(0, 10) >= today,
        )
        .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))[0]
      if (next)
        lines.push(
          why.schedule(friendlyDay(next.scheduled_at.slice(0, 10), today), next.seats_left),
        )
      else if (center.accredited.includes(code)) lines.push(why.accredited)
    }
  }
  if (entry?.possible_jobs.length)
    lines.push(copy.jobs(entry.possible_jobs.slice(0, 3).map(readable).join(', ')))
  const nc = ncLevel(match.qualification.name)
  const facts = [
    nc && en.qualification.tags.level(nc),
    entry?.competencies.length && en.qualification.tags.competencies(entry.competencies.length),
    match.qualification.sector,
  ].filter(Boolean)
  return (
    <HoverInfo label={copy.label(match.qualification.name)} title={copy.title} tone={kind}>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {lines.map((line) => (
          <li key={line} className="text-13 leading-[1.5] font-normal text-ink">
            {line}
          </li>
        ))}
      </ul>
      {facts.length > 0 && (
        <p className="m-0 text-12 leading-[1.4] font-normal text-muted">{facts.join(' · ')}</p>
      )}
      <Link
        to={qualificationHref(code, pathname.startsWith(paths.tspWebview))}
        className="rounded-4 mt-1 inline-flex items-center gap-1 self-start text-13 font-semibold text-blue underline-offset-2 hover:underline focus-visible:outline-3 focus-visible:outline-focus"
      >
        {copy.library}
        <Icon name="arrowRight" size="0.85rem" />
      </Link>
    </HoverInfo>
  )
}

function CenterSection({
  tone,
  rows,
  nowhere,
  highlightId,
  onSelect,
}: {
  tone: 'training' | 'assessment' | 'both'
  rows: Row[]
  highlightId?: string | null
  /** No center of either kind lists the top match: the section suggests how to widen the search. */
  nowhere?: Match
  onSelect: (id: string, code: string) => void
}) {
  const all = useCopy().explore.skillList
  const copy = all[tone]
  // Centers that do both are a bonus: without one the section isn't there.
  if (!rows.length && tone === 'both') return null
  return (
    <section className="flex flex-col gap-2">
      <SectionHead tone={tone} heading={copy.heading} note={copy.note} />
      {!rows.length &&
        (nowhere ? (
          <NoCenterSuggestion match={nowhere} />
        ) : (
          <p className="m-0 text-12 text-muted">{all.none}</p>
        ))}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {rows.map((row, index) => (
          <QualificationRow
            key={row.match.qualification.code}
            row={row}
            tone={tone}
            first={index === 0}
            highlightId={highlightId}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </section>
  )
}

type Level = 'high' | 'moderate' | 'low'

/** An area's level as the server words its home region's: its share against an even share across the regions. */
function areaLevel(share: number | null, regions: number): Level {
  const ratio = (share ?? 0) * Math.max(regions, 1)
  return ratio >= 1.5 ? 'high' : ratio >= 0.5 ? 'moderate' : 'low'
}

const levelTag: Record<Level, string> = {
  high: 'bg-[#b45309] text-white',
  moderate: 'bg-warn-bg text-warn-ink',
  low: 'bg-chip text-muted',
}
const levelOnCard: Record<Level, string> = {
  high: levelTag.high,
  moderate: 'bg-surface text-warn-ink',
  low: 'bg-surface text-muted',
}

function jobsLine(titles: readonly string[], fallback: string) {
  const named = titles.slice(0, 2).map(readable)
  return named.length ? named.join(' and ') : fallback
}

/**
 * Where the qualification in focus is wanted: the learner's own area, the places hiring most besides it, and how many
 * regions the levels are judged against.
 */
function demandPicture(explore: Explore) {
  const data: Outlook | undefined = explore.outlook.data
  const home = data?.home_demand ?? null
  const regions =
    home?.ranked_of || (data?.areas.filter((area) => area.posting_count > 0).length ?? 0)
  const places = (data?.areas ?? [])
    .filter((area) => area.region_code !== home?.region_code && area.posting_count >= MIN_RECORDS)
    .sort((a, b) => b.posting_count - a.posting_count)
    .slice(0, PLACES)
  const homeArea = data?.areas.find((area) => area.region_code === home?.region_code)
  const name = data?.qualification.name ?? explore.focusName ?? ''
  const weak = Boolean(home && (home.level === 'low' || home.level === 'none' || home.limited))
  return { data, home, regions, places, homeArea, name, weak }
}

/** The one place to point at: the learner's own area when it is hiring, otherwise the place hiring most. */
function topDemand(explore: Explore): AreaOutlook | null {
  const { homeArea, places, weak } = demandPicture(explore)
  if (homeArea && !weak && homeArea.posting_count >= MIN_RECORDS) return homeArea
  return places[0] ?? null
}

function AreaButton({
  area,
  level,
  jobs,
  pick,
  onArea,
}: {
  area: AreaOutlook
  level: Level
  jobs: string
  /** In Best for you: what the pick is, over the card, and the whole card amber. */
  pick?: string
  onArea: (regionCode: string) => void
}) {
  const copy = useCopy().explore.skillList.work
  return (
    <Button
      aria-label={copy.open(area.name)}
      onPress={() => onArea(area.region_code)}
      className={cx(
        'flex w-full cursor-pointer flex-col rounded-12 border p-2.5 text-left',
        'transition-colors duration-150 data-hovered:border-navy',
        'data-focus-visible:outline-3 data-focus-visible:outline-focus',
        pick ? [pickCard, sectionTone.work.card].join(' ') : 'border-border bg-surface',
      )}
    >
      {pick && <PickLabel tone="work" label={pick} />}
      <span className="flex w-full items-center justify-between gap-2">
        <span className="min-w-0">
          <span className="block text-13 leading-[1.35] font-bold text-navy">{area.name}</span>
          <span className="block text-11 leading-[1.4] text-muted">{jobs}</span>
        </span>
        <span
          className={cx(
            'flex-none rounded-full px-2 py-0.5 text-11 font-semibold whitespace-nowrap',
            pick ? levelOnCard[level] : levelTag[level],
          )}
        >
          {copy.level[level]}
        </span>
      </span>
    </Button>
  )
}

/**
 * Signed in: qualifications that fit the learner's Skill Passport skills (Kuya Manuel's Driving and Cooking) that the
 * search did not show, each a search of its own on press. A guest has no passport, so nothing is shown.
 */
function SkillPicks({
  explore,
  onQualification,
}: {
  explore: Explore
  onQualification: (code: string, name: string) => void
}) {
  const copy = useCopy().explore.skillList.work.also
  if (explore.passportStatus !== 'loaded' || !explore.skillPicks.length) return null
  return (
    <div role="group" aria-label={copy.heading} className="flex flex-col gap-2 pt-1">
      <p className="m-0 flex items-center gap-1.5 text-12 font-bold text-navy">
        <Icon name="lightbulb" size="0.9rem" className={sectionTone.work.ink} />
        {copy.heading}
      </p>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {explore.skillPicks.map(({ skill, qualification }) => (
          <li key={qualification.code}>
            <Button
              aria-label={copy.open(qualification.name)}
              onPress={() => onQualification(qualification.code, qualification.name)}
              className={cx(
                'flex w-full cursor-pointer items-center justify-between gap-2 rounded-12 border border-dashed p-2.5 text-left',
                'border-[#b45309]/40 bg-surface transition-colors duration-150 data-hovered:border-navy',
                'data-focus-visible:outline-3 data-focus-visible:outline-focus',
              )}
            >
              <span className="min-w-0">
                <span className="block text-13 leading-[1.35] font-bold text-navy">
                  {qualification.name}
                </span>
                <span className="block text-11 leading-[1.4] text-muted">
                  {copy.because(skill)}
                </span>
              </span>
              <Icon name="arrowRight" size="0.9rem" className="flex-none text-muted" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function WorkSection({
  explore,
  onArea,
  onQualification,
}: {
  explore: Explore
  onArea: (regionCode: string) => void
  onQualification: (code: string, name: string) => void
}) {
  const copy = useCopy().explore.skillList.work
  const outlook = explore.outlook
  const signedIn = explore.passportStatus === 'loaded'
  const { data, home, regions, places, homeArea, name, weak } = demandPicture(explore)
  const homeName = home ? (homeArea?.name ?? home.name) : null
  // No records where the learner is: "Demand not available", never a level (QA-2026-11-28 retest of QA-2026-11-23-W).
  const noData = Boolean(home && (home.level === 'none' || !home.posting_count))
  // US-0026: real postings only. A qualification without reviewed postings has modelled demand, so the cities are then
  // those of the job the learner searched, when postings carry exactly that title.
  const citiesIn = (region: string, area: string) =>
    data?.demand_is_sample ? (
      <JobCities
        title={explore.search?.query ?? ''}
        place={{ region, province: null }}
        area={area}
        from={explore.reference}
        className="mt-1.5 px-2.5"
      />
    ) : (
      <QualificationCities
        code={explore.demandCode}
        region={region}
        job={name}
        area={area}
        from={explore.reference}
        className="mt-1.5 px-2.5"
      />
    )

  return (
    <section className="flex flex-col gap-2">
      <SectionHead
        tone="work"
        heading={copy.heading}
        note={signedIn ? `${copy.note} ${copy.tsp}` : copy.note}
      />
      {outlook.isPending && explore.demandCode ? (
        <p role="status" className="m-0 text-12 text-muted">
          {copy.loading}
        </p>
      ) : outlook.isError ? (
        <p role="alert" className="m-0 text-12 text-warn-ink">
          {copy.failed}
        </p>
      ) : !data || (!home && !places.length) ? (
        <p className="m-0 text-12 text-muted">{copy.empty}</p>
      ) : (
        <>
          {home && homeName && (
            <div
              className={cx(
                'flex items-start gap-2 rounded-12 px-3 py-2.5',
                noData
                  ? 'bg-panel text-ink'
                  : weak
                    ? 'bg-warn-bg text-warn-ink'
                    : 'bg-good-bg text-good-ink',
              )}
            >
              <Icon name="info" size="0.95rem" className="mt-0.5 flex-none" />
              <div className="min-w-0">
                <p className="m-0 text-12 leading-[1.4] font-bold">
                  {noData
                    ? copy.none(homeName)
                    : weak
                      ? copy.low(homeName)
                      : copy.good(homeName, copy.levelWord[home.level])}
                </p>
                <p className="m-0 mt-0.5 text-12 leading-[1.4]">
                  {noData
                    ? places.length
                      ? copy.noneBody
                      : copy.noneAlone
                    : (weak ? (places.length ? copy.lowBody : copy.lowAlone) : copy.goodBody)(
                        jobsLine(homeArea?.titles ?? [], name),
                      )}
                </p>
              </div>
            </div>
          )}
          {home && homeName && !noData && citiesIn(home.region_code, homeName)}
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {places.map((area) => (
              <li key={area.region_code}>
                <AreaButton
                  area={area}
                  level={areaLevel(area.demand_share, regions)}
                  jobs={jobsLine(area.titles, name)}
                  onArea={onArea}
                />
                {citiesIn(area.region_code, area.name)}
              </li>
            ))}
          </ul>
          {data.demand_is_sample && <p className="m-0 text-11 text-muted">{copy.modelled}</p>}
        </>
      )}
      <SkillPicks explore={explore} onQualification={onQualification} />
    </section>
  )
}

/** One Best for you card, explained: what was picked, a few numbers, and the reasons, in its kind's color. */
function WhyCard({
  tone,
  pick,
  title,
  subtitle,
  facts,
  reasons,
}: {
  tone: 'work' | 'training' | 'assessment'
  pick: string
  title: string
  subtitle?: string | null
  facts: string[]
  reasons: string[]
}) {
  const copy = useCopy().explore.skillList.best.why
  const { icon, ink } = sectionTone[tone]
  return (
    <section
      aria-label={`${pick}: ${title}`}
      className={cx('rounded-16 border p-3.5', pickCard, sectionTone[tone].card)}
    >
      <PickLabel tone={tone} label={pick} />
      <h3 className="m-0 text-15 leading-[1.35] font-bold text-navy">{title}</h3>
      {subtitle && <p className="m-0 mt-0.5 text-12 leading-[1.4] text-muted">{subtitle}</p>}
      {facts.length > 0 && (
        <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
          {facts.map((fact) => (
            <li
              key={fact}
              className="rounded-full bg-surface px-2.5 py-1 text-12 leading-tight font-semibold text-navy"
            >
              {fact}
            </li>
          ))}
        </ul>
      )}
      <p className="m-0 mt-3 text-11 font-bold tracking-[0.04em] text-muted uppercase">
        {copy.reasons}
      </p>
      <ul className="m-0 mt-1 flex list-none flex-col gap-1.5 p-0">
        {reasons.map((reason) => (
          <li key={reason} className="flex items-start gap-2 text-13 leading-[1.45] text-ink">
            <Icon
              name={icon as IconName}
              size="0.85rem"
              className={cx('mt-[3px] flex-none', ink)}
            />
            <span>{reason}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

type SkillCopy = ReturnType<typeof useCopy>['explore']['skillList']

/** Why a center is the pick: the qualification it serves, how near it is, and what it has on now. */
function centerReasons(
  kind: CenterKind,
  row: Row,
  explore: Explore,
  demand: AreaOutlook | null,
  all: SkillCopy,
): { facts: string[]; reasons: string[] } {
  const copy = all.best.why
  const { match, center } = row
  const code = match.qualification.code
  const facts: string[] = []
  const reasons: string[] = []
  if (!center) return { facts, reasons }
  const top = explore.matches[0]
  reasons.push(copy.fits(match.qualification.name, all.strength[strength(match)].toLowerCase()))
  if (top && top.qualification.code !== code) reasons.push(copy.nextBest(top.qualification.name))
  const count = explore.centers.filter((c) => c.kind === kind && offers(c, code)).length
  if (center.distanceKm != null) {
    const km = roundKm(center.distanceKm)
    facts.push(`${km} km`)
    reasons.push(copy.nearest(count, km))
  } else {
    reasons.push(copy.only(count))
    reasons.push(copy.needPlace)
  }
  if (kind === 'training') {
    const programs = center.programs.filter((p) => p.qualification.code === code)
    if (programs.some((p) => p.scholarship_open)) reasons.push(copy.scholarship)
    const next = programs
      .map((p) => p.start_date)
      .filter((day): day is string => Boolean(day && day >= explore.today))
      .sort()[0]
    if (next) reasons.push(copy.starts(friendlyDay(next, explore.today)))
    const hours = programs.find((p) => p.duration_hours)?.duration_hours
    if (hours) reasons.push(copy.hours(hours))
  } else {
    const next = center.schedules
      .filter(
        (s) =>
          s.qualification.code === code &&
          s.status === 'open' &&
          s.scheduled_at.slice(0, 10) >= explore.today,
      )
      .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))[0]
    if (next)
      reasons.push(
        copy.schedule(friendlyDay(next.scheduled_at.slice(0, 10), explore.today), next.seats_left),
      )
    else if (center.accredited.includes(code)) reasons.push(copy.accredited)
  }
  if (demand && center.regionCode === demand.region_code) reasons.push(copy.inDemand(demand.name))
  if (explore.recommendedIds.includes(center.id)) reasons.push(copy.starred)
  return { facts, reasons }
}

/**
 * The Analysis dialog of Best for you: the same three cards, each with the numbers and reasons that put it there, so
 * what the dialog says always matches what the list shows.
 */
function BestAnalysis({
  explore,
  demand,
  training,
  assessment,
  onDone,
}: {
  explore: Explore
  demand: AreaOutlook | null
  training: Row | undefined
  assessment: Row | undefined
  onDone: () => void
}) {
  const all = useCopy().explore.skillList
  const best = all.best
  const copy = best.why
  const { data, home, regions, homeArea, name } = demandPicture(explore)
  const cards: ReactNode[] = []

  if (demand && data) {
    const ranked = [...data.areas].sort((a, b) => b.posting_count - a.posting_count)
    const rank = ranked.findIndex((area) => area.region_code === demand.region_code) + 1
    const of = Math.max(regions, rank)
    const total = data.totals.posting_count
    const reasons: string[] = []
    if (home && homeArea?.region_code === demand.region_code)
      reasons.push(copy.homeGood(demand.name, name))
    else if (home) reasons.push(copy.homeWeak(homeArea?.name ?? home.name))
    else reasons.push(copy.noHome)
    if (total > 0)
      reasons.push(copy.share(Math.round((demand.posting_count / total) * 100), total, rank, of))
    reasons.push(copy.balance[demand.balance])
    if (demand.titles.length)
      reasons.push(copy.jobs(demand.titles.slice(0, 3).map(readable).join(', ')))
    if (data.demand_is_sample) reasons.push(copy.modelled)
    cards.push(
      <WhyCard
        key="demand"
        tone="work"
        pick={best.demand}
        title={demand.name}
        subtitle={name}
        facts={[
          all.work.level[areaLevel(demand.demand_share, regions)],
          copy.records(demand.posting_count),
          copy.rank(rank, of),
          copy.sitesHere(demand.training_sites, demand.assessment_sites),
        ]}
        reasons={reasons}
      />,
    )
  }
  for (const [kind, row, pick] of [
    ['training', training, best.training],
    ['assessment', assessment, best.assessment],
  ] as const) {
    if (!row?.center) continue
    const { facts, reasons } = centerReasons(kind, row, explore, demand, all)
    if (
      kind === 'assessment' &&
      training?.center &&
      training.match.qualification.code === row.match.qualification.code &&
      samePlace(training.center, row.center)
    )
      reasons.push(copy.samePlace)
    const town = row.center.city ?? row.center.province ?? row.center.region
    cards.push(
      <WhyCard
        key={kind}
        tone={kind}
        pick={pick}
        title={row.center.name}
        subtitle={[row.match.qualification.name, town].filter(Boolean).join(' · ')}
        facts={[all.strength[strength(row.match)], ...facts]}
        reasons={reasons}
      />,
    )
  }

  const focus = training?.match.qualification.name ?? assessment?.match.qualification.name ?? name
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-13 leading-[1.5] text-muted">{copy.intro(name || focus)}</p>
      {cards}
      <Button
        onPress={onDone}
        className={cx(button({ variant: 'secondary', height: 44, text: 14 }), 'w-full')}
      >
        <Icon name="pin" />
        {copy.done}
      </Button>
    </div>
  )
}

/**
 * Best for you, at the top of All: the place hiring most for these skills, the best training center and the best
 * assessment center (the first of each section below), each card in its section's color. The Analysis button under them opens
 * a dialog that explains each of the three picks from the same records.
 */
function BestSection({
  explore,
  training,
  assessment,
  onSelect,
  onArea,
}: {
  explore: Explore
  training: Row | undefined
  assessment: Row | undefined
  onSelect: (id: string, code: string) => void
  onArea: (regionCode: string) => void
}) {
  const best = useCopy().explore.skillList.best
  const [open, setOpen] = useState(false)
  const demand = topDemand(explore)
  const { regions, name } = demandPicture(explore)
  // Without a place there is nothing to measure from, so no center is called best (QA-2026-11-28-NEW3).
  const needPlace = !explore.reference
  if (!demand && !training && !assessment && !needPlace) return null
  const canAnalyse = Boolean(explore.demandCode && explore.outlook.data)
  return (
    <section className="flex flex-col gap-2">
      <SectionHead tone="best" heading={best.heading} note={best.note} />
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {demand && (
          <li>
            <AreaButton
              area={demand}
              level={areaLevel(demand.demand_share, regions)}
              jobs={jobsLine(demand.titles, name)}
              pick={best.demand}
              onArea={onArea}
            />
          </li>
        )}
        {needPlace && (
          <li>
            <p
              role="status"
              className="m-0 flex items-start gap-2 rounded-12 border border-border bg-surface p-3 text-13 leading-[1.5] text-ink"
            >
              <Icon name="pin" className="mt-0.5 flex-none text-blue" />
              {best.needPlace}
            </p>
          </li>
        )}
        {training && (
          <QualificationRow
            row={training}
            tone="training"
            first
            pick={best.training}
            today={explore.today}
            onSelect={onSelect}
          />
        )}
        {assessment && (
          <QualificationRow
            row={assessment}
            tone="assessment"
            first
            pick={best.assessment}
            today={explore.today}
            onSelect={onSelect}
          />
        )}
      </ul>
      {/* Under the picks: the numbers behind them. */}
      {canAnalyse && (
        <Button
          aria-haspopup="dialog"
          onPress={() => setOpen(true)}
          className={cx(button({ variant: 'secondary', height: 44, text: 14 }), 'w-full')}
        >
          <Icon name="growth" />
          {best.analysis}
        </Button>
      )}
      <ModalDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={best.why.title}
        closeLabel={best.close}
        wide
      >
        <BestAnalysis
          explore={explore}
          demand={demand}
          training={training}
          assessment={assessment}
          // Back to the cards and the map: the dialog gets out of the way.
          onDone={() => setOpen(false)}
        />
      </ModalDialog>
    </section>
  )
}

/**
 * The list under the pills: Best for you, Training centers, Assessment centers, Both, then Work. Assess and Train narrow it to one
 * kind; Demand shows only Work.
 */
export function SkillResults({
  explore,
  view,
  onSelect,
  onArea,
  onQualification,
  highlightId = null,
}: {
  explore: Explore
  view: View
  onSelect: (id: string, code: string) => void
  onArea: (regionCode: string) => void
  /** A qualification suggested from the learner's skills, searched as one chosen from the library. */
  onQualification: (code: string, name: string) => void
  /** The center last opened from the list or the map (US-0014 AC2). */
  highlightId?: string | null
}) {
  const copy = useCopy().explore.results
  const { matches, centers, search } = explore
  if (!search) return null
  if (!matches.length) {
    return (
      <p role="status" className="m-0 rounded-12 bg-panel p-3 text-13 leading-[1.5] text-ink">
        {copy.noMatch}
      </p>
    )
  }
  const hasPlace = explore.reference !== null
  const training = rowsFor('training', matches, centers, explore.rangeKm, hasPlace)
  const assessment = rowsFor('assessment', matches, centers, explore.rangeKm, hasPlace)
  const both = bothRows(matches, centers)
  // No center of either kind lists any match (once centers have loaded): say so once, with ways to widen the search.
  const nowhere =
    centers.length > 0 && !training.length && !assessment.length
      ? [...matches].sort((x, y) => y.score - x.score)[0]
      : undefined
  return (
    <div className="flex flex-col gap-5">
      {view === 'all' && (
        <BestSection
          explore={explore}
          training={explore.reference ? training[0] : undefined}
          assessment={explore.reference ? assessment[0] : undefined}
          onSelect={onSelect}
          onArea={onArea}
        />
      )}
      {(view === 'all' || view === 'training') && (
        <CenterSection
          tone="training"
          rows={training}
          nowhere={nowhere}
          highlightId={highlightId}
          onSelect={onSelect}
        />
      )}
      {(view === 'all' || view === 'assessment') && (
        <CenterSection
          tone="assessment"
          rows={assessment}
          nowhere={view === 'assessment' ? nowhere : undefined}
          highlightId={highlightId}
          onSelect={onSelect}
        />
      )}
      {view === 'all' && <CenterSection tone="both" rows={both} onSelect={onSelect} />}
      {(view === 'all' || view === 'demand') && <FindJobs explore={explore} />}
      {(view === 'all' || view === 'demand') && <ProvinceJobs explore={explore} />}
      {(view === 'all' || view === 'demand') && (
        <WorkSection explore={explore} onArea={onArea} onQualification={onQualification} />
      )}
    </div>
  )
}
