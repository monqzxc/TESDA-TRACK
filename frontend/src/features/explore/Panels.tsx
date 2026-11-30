import { useQuery } from '@tanstack/react-query'
import { qualificationsQuery } from '../../api/queries.ts'
import { useEffect, useId, useRef, useState } from 'react'
import { Button, Dialog, DialogTrigger, Popover, Switch, ToggleButton } from 'react-aria-components'
import { Link, useNavigate } from 'react-router'
import { FoldedProvenance } from '../../components/DataProvenance.tsx'
import { Icon, type IconName } from '../../components/Icon.tsx'
import { InfoPopover } from '../../components/InfoPopover.tsx'
import { useCopy, useServerText } from '../../i18n/copy.ts'
import { cx } from '../../lib/style.ts'
import { paths } from '../../paths.ts'
import { button } from '../../styles/buttons.ts'
import { useFinderStore } from '../finder/store.ts'
import { CenterSuggestionFeedback } from '../suggestion-feedback/CenterSuggestionFeedback.tsx'
import { SuggestionFeedback } from '../suggestion-feedback/SuggestionFeedback.tsx'
import { VisitFeedback } from '../suggestion-feedback/VisitFeedback.tsx'
import { DemandPanel } from './DemandPanel.tsx'
import { GuidedResults } from './GuidedResults.tsx'
import { PlaceField } from './PlaceField.tsx'
import { offeringsQuery, type ClientConfig } from '../training/api.ts'
import type { CenterKind } from '../training/address.ts'
import { googleMapsDirections, RoutePanel } from '../training/CenterDetail.tsx'
import { placeLabel, type Center, type Point } from '../training/centers.ts'
import { travelTime } from '../training/format.ts'
import { NoLocationTag, unlocated } from '../training/NoLocationTag.tsx'
import { useTrainingStore } from '../training/state.ts'
import type { Match } from '../finder/api.ts'
import type { View } from './ExplorePage.tsx'
import {
  anyScholarship,
  cardsFor,
  countedCenters,
  estimateMinutes,
  firstKind,
  hasScholarship,
  CUSTOM_KM,
  customKm,
  inRangeOr,
  REACH_KM,
  reachOf,
  relatedWithin,
  roundKm,
  type QualificationCard,
  type Reach,
  type Related,
} from './explore.ts'
import type { AssessmentWhy, RankedCenter } from './recommend.ts'
import { CenterVerdict } from './CenterVerdict.tsx'
import type { VerdictSource } from './verdict.ts'
import { useExploreStore, type Explore } from './useExplore.ts'
import { ASSESS_FIRST, type QualificationFit } from '../tsp/passport.ts'
import { splitPhones } from '../../lib/phone.ts'

const heading = 'm-0 text-15 leading-[1.35] font-bold text-navy'
const note = 'm-0 text-13 leading-[1.5] text-muted'
const tag = 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-12 font-semibold'
// Solid like the demand levels: the tags a learner scans for first.
const solidTag =
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-12 font-bold text-white'
const kindIcon = { training: 'learn', assessment: 'award' } as const
// The map's marker colors (CenterMapLeaflet's COLORS), so a row and its pin read as the same kind.
const kindColor = { training: 'text-blue', assessment: 'text-teal' } as const
const kindFill = { training: 'bg-fill', assessment: 'bg-[#0d9488]' } as const
// A result card's left edge, in its kind's map color, so each card reads as training or assessment at a glance.
const kindEdge = { training: 'border-l-blue', assessment: 'border-l-[#0d9488]' } as const
// The center card's header band: a shade darker for assessment, so its small white text stays readable.
const kindBand = { training: 'bg-fill', assessment: 'bg-[#0f766e]' } as const
// Cards that float over the panel, and lift a little more when hovered.
const floating =
  'shadow-[0_1px_2px_rgb(var(--track-shadow-rgb)/0.06),0_4px_12px_-4px_rgb(var(--track-shadow-rgb)/0.16)]'
const lifted =
  'hover:shadow-[0_2px_4px_rgb(var(--track-shadow-rgb)/0.08),0_14px_28px_-8px_rgb(var(--track-shadow-rgb)/0.28)]'
const lift = 'transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out'
// A white card on the panel's page tone: the panel's sections all sit on one.
const card = 'rounded-14 border border-border bg-surface'

/** A qualification whose CORE units the learner's certificates show, and what the server says to do next. */
type Readiness = { qualification: string; fit: QualificationFit }
type NextStepCopy = ReturnType<typeof useCopy>['explore']['tspProfile']['nextStep']
/** How many of the server's reasons a ranked training center shows. */
const SERVER_REASONS_SHOWN = 2
/** How many unit names the note lists before "and N more". */
const UNITS_SHOWN = 3

/**
 * The next step from the learner's Skill Passport (US-0004): ready for assessment, renew, or train for the
 * missing units first. Counts and unit names come from the server's coverage, never from a template.
 */
function NextStepNote({ readiness, copy }: { readiness: Readiness; copy: NextStepCopy }) {
  const { qualification, fit } = readiness
  const coverage = fit.coverage
  const covered = coverage?.covered.length ?? 0
  const total = covered + (coverage?.missing.length ?? 0)
  const missing = coverage?.missing ?? []
  const listed = missing.slice(0, UNITS_SHOWN).join('; ')
  const more = missing.length - UNITS_SHOWN
  const step =
    fit.next_step === 'renew' ? 'renew' : fit.next_step === 'gap_training' ? 'gap' : 'assess'
  const good = step !== 'gap'
  // Kuya Manuel: no certificate, but a job he has done backs a strong fit, so experience is the reason.
  const byExperience = fit.assessment_basis === 'experience'
  const licenses = fit.licenses ?? []
  return (
    <div
      data-testid="may-be-ready"
      data-next-step={fit.next_step}
      className={cx(
        'flex items-start gap-2 rounded-10 px-3 py-2 text-13 leading-[1.5]',
        good ? 'bg-good-bg text-good-ink' : 'bg-soft text-blue',
      )}
    >
      <Icon name={good ? 'award' : 'learn'} className="mt-0.5 flex-none" />
      <div className="grid gap-1">
        <strong className="block">{copy.title[step]}</strong>
        <p className="m-0">
          {step === 'renew'
            ? copy.renew(qualification)
            : byExperience
              ? copy.experience((fit.experience ?? []).join(', '), qualification)
              : copy.units(qualification, covered, total)}
        </p>
        {licenses.length > 0 && <p className="m-0">{copy.licenses(licenses.join(', '))}</p>}
        {step !== 'renew' && !byExperience && missing.length > 0 && (
          <p className="m-0">{more > 0 ? copy.missingMore(listed, more) : copy.missing(listed)}</p>
        )}
        {step === 'gap' && <p className="m-0">{copy.coc}</p>}
        {(coverage?.expired?.length ?? 0) > 0 && step !== 'renew' && (
          <p className="m-0">{copy.expired}</p>
        )}
      </div>
    </div>
  )
}

/** The on/off track of a Switch, drawn the same for every switch in the panel. Put it inside a `group` Switch. */
export function SwitchTrack() {
  return (
    <span
      className="relative h-6 w-[42px] flex-none rounded-full bg-dash transition-[background] duration-200 group-data-selected:bg-fill motion-reduce:transition-none"
      aria-hidden="true"
    >
      <span className="absolute top-[3px] left-[3px] size-4.5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-transform duration-200 group-data-selected:translate-x-[18px] motion-reduce:transition-none" />
    </span>
  )
}

/** Find my pathway, picked up at the readiness check for one qualification: the same goal and reading of it. */
function useOpenPathway() {
  const navigate = useNavigate()
  const search = useExploreStore((state) => state.search)
  if (!search) return null
  return (code: string) => {
    const finder = useFinderStore.getState()
    finder.begin({
      query: search.query,
      profile: search.result.profile,
      sessionId: null,
      sessionOwner: null,
      mode: search.result.search ? 'skills' : 'goal',
    })
    finder.choose(code)
    void navigate(paths.finderReadiness)
  }
}

/** 10.1 km · 28 min · Manila (or 5 hr 30 min, farther away), each behind its icon; without the city where the place is shown already. */
export function TripMeta({
  center,
  className = 'text-muted',
  withPlace = true,
}: {
  center: Center
  className?: string
  withPlace?: boolean
}) {
  const copy = useCopy().explore.trip
  const minutes = center.distanceKm === null ? null : estimateMinutes(center.distanceKm)
  const place = withPlace ? center.city || placeLabel(center) : ''
  const item = 'inline-flex items-center gap-1'
  return (
    <span
      className={cx('mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-13 leading-[1.4]', className)}
    >
      {center.distanceKm !== null && (
        <span className={item}>
          <Icon name="distance" />
          {copy.km(roundKm(center.distanceKm))}
        </span>
      )}
      {unlocated(center) && <NoLocationTag />}
      {minutes !== null && (
        <span className={item}>
          <Icon name="car" label={copy.byCar} />
          {travelTime(minutes)}
        </span>
      )}
      {place && (
        <span className={item}>
          <Icon name="pin" />
          {place}
        </span>
      )}
    </span>
  )
}

/**
 * US-0004: what the signed-in learner's Skill Passport says, under "From your TSP profile": skills, licenses and
 * home area. Nothing for a guest or an account without a
 * passport. If the profile can't be loaded, it says so; the place box below (LocationRow) lets the learner go on.
 */
export function TspProfilePanel({ explore }: { explore: Explore }) {
  const copy = useCopy().explore.tspProfile
  const { passport, passportStatus } = explore
  if (passportStatus === 'none') return null
  if (passportStatus === 'loading') {
    return (
      <p role="status" className={note}>
        {copy.loading}
      </p>
    )
  }
  if (passportStatus === 'failed' || !passport) {
    return (
      <p
        role="alert"
        className="m-0 rounded-10 bg-warn-bg px-3 py-2 text-13 leading-[1.5] text-warn-ink"
      >
        {copy.failed}
      </p>
    )
  }
  // The city and province, else the region the search measures from (QA-2026-11-18-D: an API or profile with only a
  // region showed "None listed" here while the location line used that region as the home area).
  const home =
    [passport.municipality, passport.province].filter(Boolean).join(', ') ||
    explore.regions.find((region) => region.code === passport.region_code)?.name ||
    ''
  const rows: [string, string][] = [
    [copy.skills, passport.skills.join(', ') || copy.none],
    [copy.licenses, (passport.licenses ?? []).join(', ') || copy.none],
    [copy.homeArea, home || copy.none],
  ]
  return (
    <section aria-labelledby="tsp-profile-heading" className={cx(card, 'flex flex-col gap-2 p-3')}>
      <div className="flex flex-wrap items-center gap-2">
        <Icon name="award" className="text-teal" />
        <h2 id="tsp-profile-heading" className={heading}>
          {copy.heading}
        </h2>
        <span className="ml-auto text-11 text-muted">{copy.sample}</span>
      </div>
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-13 leading-[1.45]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-semibold text-ink">{label}</dt>
            <dd className="m-0 text-navy">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/**
 * Region and province filters, Scholarships only, how many centers they leave, and Clear all (QA: US-0014 AC3). The
 * type filter is the Training/Assessment chips and the place is the location section above; Clear all resets those
 * too. All of it is in the address except the typed place, which is never stored. Drawn bare: it sits in the map's
 * Filters popover (MapFilters), which gives it its surface.
 */
export function CenterFilters({
  regions,
  provinces,
  region,
  province,
  scholarship,
  count,
  rangeKm,
  canClear,
  onRegion,
  onProvince,
  onScholarship,
  onClear,
}: {
  regions: { code: string; name: string }[]
  provinces: string[]
  region: string | null
  province: string | null
  /** Only training centers with an open scholarship. */
  scholarship: boolean
  count: number
  /** The learner's range when there is a place, so the count is of the centers within it. */
  rangeKm: number | null
  canClear: boolean
  onRegion: (code: string | null) => void
  onProvince: (name: string | null) => void
  onScholarship: (on: boolean) => void
  onClear: () => void
}) {
  const copy = useCopy().explore.filters
  const scholarshipHelpId = useId()
  const select =
    'min-h-11 w-full min-w-0 cursor-pointer appearance-none truncate rounded-10 border border-border bg-page py-2 pr-9 pl-3 text-14 text-navy transition-colors duration-150 hover:border-hover-border focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus'
  return (
    <section aria-label={copy.label} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="flex min-w-0 flex-col gap-1 text-13 font-semibold text-ink">
          {copy.region}
          <span className="relative block">
            <select
              className={select}
              value={region ?? ''}
              onChange={(event) => onRegion(event.target.value || null)}
            >
              <option value="">{copy.allRegions}</option>
              {regions.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.name}
                </option>
              ))}
            </select>
            <Icon
              name="chevron"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
            />
          </span>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-13 font-semibold text-ink">
          {copy.province}
          <span className="relative block">
            <select
              className={select}
              value={province ?? ''}
              onChange={(event) => onProvince(event.target.value || null)}
            >
              <option value="">{copy.allProvinces}</option>
              {provinces.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <Icon
              name="chevron"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
            />
          </span>
        </label>
      </div>
      {/* One switch, worded and colored like the Scholarship open tag it filters by. Its caveat is behind the (i). */}
      <div className="flex items-center gap-1">
        <Switch
          className="group flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-10 text-14 font-semibold text-navy data-focus-visible:outline-3 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus"
          isSelected={scholarship}
          onChange={onScholarship}
          aria-describedby={scholarshipHelpId}
        >
          <span
            aria-hidden="true"
            className={cx(
              'grid size-8 flex-none place-items-center rounded-full transition-colors duration-200 motion-reduce:transition-none',
              scholarship
                ? 'bg-scholarship-fill text-white'
                : 'bg-tile-icon-violet text-scholarship-fill',
            )}
          >
            <Icon name="learn" size="1.05rem" />
          </span>
          <span className="flex-1">{copy.scholarship}</span>
          <SwitchTrack />
        </Switch>
        <InfoPopover label={copy.scholarshipInfo} paragraphs={[copy.scholarshipHelp]} />
        <p id={scholarshipHelpId} className="sr-only">
          {copy.scholarshipHelp}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-rule pt-2">
        <p role="status" className="m-0 text-13 font-semibold text-ink tabular-nums">
          {rangeKm === null ? copy.shown(count) : copy.inRange(rangeKm, count)}
        </p>
        <Button
          className={button({ variant: 'tertiary', height: 38, text: 14 })}
          isDisabled={!canClear}
          onPress={onClear}
        >
          {copy.clearAll}
        </Button>
      </div>
    </section>
  )
}

/**
 * Share my location, or type a place: where distances are measured from. Never saved, never in the address. Drawn
 * bare for the map's Filters popover; the privacy and pin details sit behind its (i).
 */
export function LocationRow({ explore }: { explore: Explore }) {
  const copy = useCopy().explore.location
  const useLocation = useTrainingStore((state) => state.useLocation)
  const error = useTrainingStore((state) => state.locationError)
  const { setUseLocation, unpinPlace } = useTrainingStore.getState()
  const state = explore.locating
    ? 'locating'
    : explore.location
      ? 'on'
      : explore.reference
        ? 'place'
        : 'off'
  const status =
    state === 'locating'
      ? copy.locating
      : state === 'on'
        ? copy.onShort
        : explore.reference?.pinned
          ? copy.fromPin(explore.reference.label)
          : explore.reference?.fromProfile
            ? copy.fromProfile(explore.reference.label)
            : explore.reference
              ? copy.fromPlace(explore.reference.label)
              : copy.offShort
  const tone = {
    locating: 'text-blue',
    on: 'text-good-ink',
    place: 'text-ink',
    off: 'text-muted',
  }[state]
  const info = explore.homeArea ? [...copy.infoBody, copy.infoProfile] : copy.infoBody

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <Switch
          className="group flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-10 text-15 font-semibold text-navy data-focus-visible:outline-3 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus"
          isSelected={useLocation}
          onChange={setUseLocation}
        >
          <span
            aria-hidden="true"
            className={cx(
              'grid size-8 flex-none place-items-center rounded-full transition-colors duration-200',
              useLocation ? 'bg-fill text-white' : 'bg-tint text-blue',
            )}
          >
            <Icon name="locate" size="1.05rem" />
          </span>
          <span className="flex-1">{copy.share}</span>
          <SwitchTrack />
        </Switch>
        <InfoPopover label={copy.info} paragraphs={info} />
      </div>
      {/* A status line under the switch: a spinner while the browser finds the learner, then a dot for on or off. */}
      <p
        role="status"
        className={cx(
          'm-0 flex items-start gap-2 pl-11 text-12 leading-[1.45] transition-colors duration-200',
          tone,
        )}
      >
        {state === 'locating' ? (
          <span
            aria-hidden="true"
            className="mt-[2px] size-3 flex-none rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
          />
        ) : (
          <span
            aria-hidden="true"
            className="mt-[5px] size-1.5 flex-none rounded-full bg-current"
          />
        )}
        <span className="min-w-0 flex-1">{status}</span>
        {!explore.location && explore.reference?.pinned && (
          <Button
            className="flex-none cursor-pointer border-0 bg-transparent p-0 text-12 font-semibold text-blue underline"
            onPress={unpinPlace}
          >
            {copy.unpin}
          </Button>
        )}
      </p>
      {error && (
        <p role="alert" className="m-0 text-13 text-warn-ink">
          {copy.errors[error]}
        </p>
      )}
      {!explore.location && <PlaceField text={explore.placeText} />}
      {!explore.location && explore.placeNotFound && (
        <p className="m-0 text-13 text-warn-ink">{copy.notFound}</p>
      )}
    </div>
  )
}

/**
 * "How far can you go?" under Filters on the map: the same answers and own distance as in the results, so the two can
 * never disagree. The map draws the radius once picked (none for Relocate).
 */
export function RadiusRow({ explore }: { explore: Explore }) {
  const copy = useCopy().explore
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 flex items-center gap-1.5 text-13 font-semibold text-navy">
        <Icon name="distance" className="text-blue" />
        {copy.results.range.heading}
      </p>
      <ReachPicker compact />
      {!explore.reference && <p className={note}>{copy.location.rangeNeedsPlace}</p>}
    </div>
  )
}

/**
 * A center as one row: its kind, its name, the matched qualification it lists, and how far. A strong match is
 * tinted green. Pressed, it opens on the map and in the card.
 */
function CenterRow({
  center,
  code,
  qualification,
  strong = false,
  recommended = false,
  detail,
  flush = false,
  onSelect,
}: {
  center: Center
  code?: string
  /** The matched qualification this center was listed for, named under the center's name. */
  qualification?: string
  strong?: boolean
  /** Recommended to the learner for the qualification in focus: starred, as its pin is. */
  recommended?: boolean
  /** One more meta line under the trip, e.g. how many qualifications the center offers. */
  detail?: string
  /** A row of a grouped list: no box of its own, the list's card and dividers separate the rows. */
  flush?: boolean
  onSelect: (id: string, code?: string) => void
}) {
  const copy = useCopy().explore
  const search = useExploreStore((state) => state.search)
  return (
    <div
      className={cx(
        'flex min-w-0 flex-col overflow-hidden',
        flush
          ? 'transition-colors duration-150 hover:bg-soft/70'
          : cx(
              'rounded-12 border',
              strong ? 'border-good-ink/15 bg-good-bg' : 'border-transparent bg-soft',
              lift,
              'hover:border-hover-border hover:bg-surface hover:shadow-[0_8px_20px_-10px_rgb(var(--track-shadow-rgb)/0.4)]',
              'motion-safe:hover:scale-[1.015] motion-safe:active:scale-[0.99]',
            ),
      )}
    >
      <Button
        onPress={() => onSelect(center.id, code)}
        className="group flex w-full cursor-pointer items-start gap-3 border-0 bg-transparent px-3 py-2.5 text-left data-focus-visible:outline-3 data-focus-visible:-outline-offset-3 data-focus-visible:outline-focus"
      >
        <Icon
          name={kindIcon[center.kind]}
          size="1.1rem"
          className={cx('mt-0.5 flex-none', kindColor[center.kind])}
        />
        <span className="min-w-0 flex-1">
          <span className="block text-14 leading-[1.35] font-semibold wrap-anywhere text-navy">
            {center.name}
          </span>
          {qualification && (
            <span className="mt-0.5 flex items-start gap-1 text-13 leading-[1.4] font-semibold text-ink">
              <Icon name="book" className="mt-0.5 flex-none text-muted" />
              {copy.results.offers[center.kind](qualification)}
            </span>
          )}
          <TripMeta center={center} />
          {detail && (
            <span className="mt-0.5 flex items-center gap-1 text-13 leading-[1.4] text-muted">
              <Icon name="book" />
              {detail}
            </span>
          )}
          {recommended && (
            <span className={cx(tag, 'mt-1.5 mr-1.5 bg-[#fdecc8] py-1 font-bold text-[#7a4a05]')}>
              <Icon name="star" />
              {copy.outlook.tag}
            </span>
          )}
          {(code
            ? center.kind === 'training' && hasScholarship(center, code)
            : anyScholarship(center)) && (
            <span className={cx(solidTag, 'mt-1.5 bg-scholarship-fill')}>
              <Icon name="learn" />
              {copy.results.scholarship}
            </span>
          )}
        </span>
        <Icon
          name="chevron"
          className="mt-1 flex-none -rotate-90 text-muted transition-transform duration-200 group-data-hovered:translate-x-0.5 group-data-hovered:text-blue"
        />
      </Button>
      <CenterSuggestionFeedback
        compact={flush ? 'flush' : true}
        center={center}
        qualificationCode={code}
        goal={search?.chosen ? undefined : search?.query}
        scope={search?.feedbackScope}
      />
    </div>
  )
}

/**
 * A picked region or province without a center for the qualification in focus: says so, with the demand recorded
 * there, and lists the nearest centers outside it so the learner still has somewhere to go.
 */
export function PlaceEmpty({
  explore,
  onSelect,
}: {
  explore: Explore
  onSelect: (id: string, code?: string) => void
}) {
  const copy = useCopy().explore.place
  const { place, demandCode: code, focusName } = explore
  if (!place || !code || explore.placeSupply.length) return null
  const region = place.regionCode
    ? (explore.regions.find((item) => item.code === place.regionCode)?.name ?? place.regionCode)
    : null
  const where = place.province ?? region ?? ''
  const outlook = explore.outlook.data
  const area = outlook?.areas.find((item) => item.region_code === place.regionCode)
  // Demand is recorded per region: said only for a region picked alone, and only with enough records to mean it.
  const demand = !place.province && area && area.posting_count >= 3 ? area.posting_count : null
  return (
    <section
      data-testid="place-empty"
      className="flex flex-col gap-2 rounded-14 border border-border bg-surface p-3"
    >
      <p role="status" className="m-0 text-14 leading-[1.5] font-semibold text-navy">
        {copy.none(focusName ?? code, where)}
      </p>
      {demand !== null && (
        <p className="m-0 text-13 leading-[1.5] text-good-ink">
          {copy.demand(demand, outlook?.demand_is_sample ?? false)}
        </p>
      )}
      {explore.outsidePlace.length ? (
        <>
          <h3 className="m-0 mt-1 text-13 font-semibold text-muted">{copy.outside(where)}</h3>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {explore.outsidePlace.map((center) => (
              <li key={center.id}>
                <CenterRow center={center} code={code} onSelect={onSelect} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="m-0 text-13 text-muted">{copy.noneOutside}</p>
      )}
    </section>
  )
}

/** Without a search: the nearest training and assessment centers to the learner, or how to see them. */
export function NearbyPanel({
  explore,
  view,
  onSelect,
}: {
  explore: Explore
  view: View
  onSelect: (id: string, code?: string) => void
}) {
  const en = useCopy()
  const copy = en.explore.nearby
  if (view === 'demand') return <DemandPanel explore={explore} />
  if (explore.loading) {
    return (
      <p role="status" className={note}>
        {en.training.results.loading}
      </p>
    )
  }
  if (!explore.reference) {
    return (
      <div className="flex flex-col items-center gap-1.5 rounded-14 border border-dashed border-dash bg-surface/60 px-4 py-5 text-center">
        <span className="mb-1 grid size-11 place-items-center rounded-12 border border-border bg-surface text-blue">
          <Icon name="compass" size="1.25rem" />
        </span>
        <h2 className={heading}>{copy.emptyHeading}</h2>
        <p className={note}>{copy.emptyBody}</p>
        <p className={note}>{copy.allCenters(explore.centers.length)}</p>
      </div>
    )
  }
  const kinds: CenterKind[] =
    view === 'training' || view === 'assessment' ? [view] : ['training', 'assessment']
  const offered = (center: Center) =>
    new Set([
      ...[...center.programs, ...center.schedules].map((listing) => listing.qualification.code),
      ...center.accredited,
    ]).size
  const recommended = new Set(explore.recommendedIds)
  return (
    <div className="flex flex-col gap-5">
      <p className="m-0 flex items-center gap-1.5 text-13 font-semibold text-ink">
        <Icon name="pin" className="text-blue" />
        {copy.eyebrow(explore.reference.mine ? copy.you : explore.reference.label)}
      </p>
      {kinds.map((kind) => {
        const ofKind = explore.centers.filter((center) => center.kind === kind)
        const nearest = inRangeOr(ofKind, explore.rangeKm).slice(0, 3)
        const closest = nearest[0]?.distanceKm
        const outOfRange = closest != null && closest > explore.rangeKm
        return (
          <section key={kind} className="flex flex-col gap-2">
            <h2 className={heading}>{kind === 'training' ? copy.training : copy.assessment}</h2>
            {outOfRange && (
              <p className="m-0 flex items-start gap-1.5 text-13 text-warn-ink">
                <Icon name="info" className="mt-0.5 flex-none" />
                {en.explore.results.noneNear(explore.rangeKm, roundKm(closest))}
              </p>
            )}
            {nearest.length ? (
              <ul
                className={cx(
                  card,
                  'm-0 list-none divide-y divide-border overflow-hidden p-0 shadow-[0_1px_2px_rgb(var(--track-shadow-rgb)/0.06)]',
                )}
              >
                {nearest.map((center) => (
                  <li key={center.id}>
                    <CenterRow
                      flush
                      center={center}
                      recommended={recommended.has(center.id)}
                      detail={offered(center) > 0 ? copy.offers(offered(center)) : undefined}
                      onSelect={onSelect}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className={note}>{copy.none}</p>
            )}
          </section>
        )
      })}
    </div>
  )
}

/** A qualification that fits, with its nearest center of one kind and, opened, the next ones. */
function QualificationCardView({
  card,
  kind,
  groupLabel,
  hasReference,
  rangeKm,
  related,
  recommended,
  onSelect,
}: {
  card: QualificationCard
  kind: CenterKind
  groupLabel: string
  hasReference: boolean
  /** How far the learner can go. */
  rangeKm: number
  /** With no center in range: a related qualification that has one, and its nearest center. */
  related: Related | null
  /** The centers recommended for this card's qualification, when it is the one in focus. */
  recommended: ReadonlySet<string>
  onSelect: (id: string, code?: string) => void
}) {
  const changeRange = useExploreStore((state) => state.changeRange)
  const en = useCopy()
  const serverText = useServerText()
  const copy = en.explore.results
  const [open, setOpen] = useState(false)
  const search = useExploreStore((state) => state.search)
  const code = card.match.qualification.code
  // Within the learner's range when any is; otherwise the nearest, under a note that it is farther.
  const [first, ...rest] = hasReference ? inRangeOr(card.centers, rangeKm) : card.centers
  const more = rest.slice(0, 4)
  // A qualification opened from the library wasn't matched, so its rows aren't tinted as a strong match.
  const strong = !search?.chosen && card.strength === 'strong'
  // Labelled when any of its training centers has a scholarship open for it, so it can be spotted in the list.
  const scholarship = card.centers.some(
    (center) => center.kind === 'training' && hasScholarship(center, code),
  )

  return (
    <article
      data-kind={kind}
      className={cx(
        'flex flex-col gap-2 rounded-14 border border-l-4 border-border bg-surface p-3',
        kindEdge[kind],
        floating,
        lift,
        'hover:border-hover-border',
        lifted,
        'motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-[1.015]',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="m-0 text-15 leading-[1.35] font-bold wrap-anywhere text-navy">
          {card.match.qualification.name}
        </h4>
        {/* A qualification opened from the library wasn't matched, so it has no strength. */}
        {!search?.chosen &&
          (card.strength === 'strong' ? (
            <span className={cx(solidTag, 'flex-none bg-good-fill')}>
              <Icon name="tick" />
              {copy.strength.strong}
            </span>
          ) : card.strength === 'good' ? (
            <span className={cx(tag, 'flex-none bg-good-bg py-1 text-good-ink')}>
              {copy.strength.good}
            </span>
          ) : (
            <span className={cx(tag, 'flex-none bg-warn-bg py-1 text-warn-ink')}>
              {copy.strength.weak}
            </span>
          ))}
      </div>
      {scholarship && (
        <span className={cx(solidTag, 'self-start bg-scholarship-fill')}>
          <Icon name="learn" />
          {copy.scholarship}
        </span>
      )}
      <p className="m-0 flex items-start gap-1.5 text-13 leading-[1.45] text-muted">
        <Icon name="sparkle" className="mt-0.5 flex-none" />
        {serverText(card.match.reason)}
      </p>
      {!search?.chosen && card.strength === 'weak' && (
        <p className="m-0 flex items-start gap-1.5 text-13 text-warn-ink">
          <Icon name="info" className="mt-0.5 flex-none" />
          {copy.weakWarning}
        </p>
      )}
      {hasReference && card.near === 0 && first?.distanceKm != null && (
        <p className="m-0 flex items-start gap-1.5 text-13 text-warn-ink">
          <Icon name="info" className="mt-0.5 flex-none" />
          <span>
            {copy.noneNear(rangeKm, roundKm(first.distanceKm))}{' '}
            <Button
              onPress={changeRange}
              aria-label={copy.changeRangeLabel(rangeKm)}
              className="cursor-pointer border-0 bg-transparent p-0 text-13 font-semibold text-blue underline underline-offset-2 data-focus-visible:outline-3 data-focus-visible:outline-focus data-hovered:text-navy"
            >
              {copy.changeRange}
            </Button>
          </span>
        </p>
      )}
      {first && (
        <CenterRow
          center={first}
          code={code}
          qualification={card.match.qualification.name}
          strong={strong}
          recommended={recommended.has(first.id)}
          onSelect={onSelect}
        />
      )}
      {open &&
        more.map((center) => (
          <CenterRow
            key={center.id}
            center={center}
            code={code}
            qualification={card.match.qualification.name}
            strong={strong}
            recommended={recommended.has(center.id)}
            onSelect={onSelect}
          />
        ))}
      {more.length > 0 && (
        <Button
          className={cx(button({ variant: 'tertiary', height: 36, snug: true }), 'self-start')}
          onPress={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? copy.fewerCenters : copy.moreCenters(more.length)}
          <Icon name="chevron" className={cx('transition-transform', open && 'rotate-180')} />
        </Button>
      )}
      {related && (
        <div className="flex flex-col gap-1.5 border-t border-rule pt-2">
          <p className="m-0 flex items-center gap-1.5 text-13 font-semibold text-navy">
            <Icon name="sparkle" />
            {copy.related.heading(rangeKm)}
          </p>
          <CenterRow
            center={related.center}
            code={related.qualification.code}
            qualification={related.qualification.name}
            onSelect={onSelect}
          />
        </div>
      )}
      {search && !search.chosen && (
        <SuggestionFeedback
          compact="inset"
          kind="qualification"
          resultKey={code}
          resultName={`${card.match.qualification.name} · ${groupLabel}`}
          goal={search.query}
          scope={search.feedbackScope}
        />
      )}
    </article>
  )
}

const NONE: ReadonlySet<string> = new Set()

/** A group of cards, Get certified or Train, under its heading. */
function Group({
  kind,
  first,
  cards,
  hasReference,
  rangeKm,
  relatedFor,
  focus,
  readiness,
  noCenter,
  scholarshipOnly = false,
  onSelect,
}: {
  kind: CenterKind
  first: boolean
  cards: QualificationCard[]
  hasReference: boolean
  rangeKm: number
  relatedFor: (kind: CenterKind, card: QualificationCard) => Related | null
  /** The qualification in focus and the centers recommended for it. */
  focus: { code: string | null; recommended: ReadonlySet<string> }
  readiness?: Readiness
  /** No center lists the qualification in focus at all: what to try instead (US-0014 AC5). */
  noCenter?: { match: Match; related: Related | null } | null
  /** The Scholarships filter is on: an empty Train group says so instead of "no center lists it". */
  scholarshipOnly?: boolean
  onSelect: (id: string, code?: string) => void
}) {
  const { results: copy, tspProfile } = useCopy().explore
  const headingId = useId()
  const text =
    kind === 'assessment'
      ? first
        ? copy.certifyFirst
        : copy.certifySecond
      : first
        ? copy.trainFirst
        : copy.trainSecond
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <span
          className={cx(
            'grid size-7 flex-none place-items-center rounded-full text-white',
            kindFill[kind],
          )}
        >
          <Icon name={kindIcon[kind]} />
        </span>
        <h3 id={headingId} className={heading}>
          {text.heading}
        </h3>
      </div>
      {readiness && <NextStepNote readiness={readiness} copy={tspProfile.nextStep} />}
      {cards.length ? (
        cards.map((card) => (
          <QualificationCardView
            kind={kind}
            key={card.match.qualification.code}
            card={card}
            groupLabel={text.heading}
            hasReference={hasReference}
            rangeKm={rangeKm}
            related={hasReference && card.near === 0 ? relatedFor(kind, card) : null}
            recommended={card.match.qualification.code === focus.code ? focus.recommended : NONE}
            onSelect={onSelect}
          />
        ))
      ) : scholarshipOnly && kind === 'training' ? (
        <p className="m-0 flex items-start gap-2 rounded-10 bg-panel px-3 py-2 text-13 leading-[1.5] text-ink">
          <Icon name="learn" className="mt-0.5 flex-none text-scholarship-fill" />
          {copy.noScholarship}
        </p>
      ) : noCenter ? (
        <NoCenterHelp
          match={noCenter.match}
          related={noCenter.related}
          hasReference={hasReference}
          rangeKm={rangeKm}
          onSelect={onSelect}
        />
      ) : (
        <p className={note}>{copy.noCenter}</p>
      )}
    </section>
  )
}

/**
 * No center lists the qualification anywhere (QA-2026-11-18-E, US-0014 AC5). A wider range can't help, so the
 * learner gets a next step instead: a related qualification offered within their range, other qualifications of
 * the same sector in the library, and the TESDA office to ask.
 */
function NoCenterHelp({
  match,
  related,
  hasReference,
  rangeKm,
  onSelect,
}: {
  match: Match
  related: Related | null
  hasReference: boolean
  rangeKm: number
  onSelect: (id: string, code?: string) => void
}) {
  const copy = useCopy().explore.results
  const sector = match.qualification.sector
  return (
    <div
      role="status"
      data-testid="no-center-help"
      className="flex flex-col gap-2.5 rounded-12 border border-border bg-surface p-3"
    >
      <p className="m-0 text-14 leading-[1.5] text-ink">
        {copy.noCenterAnywhere(match.qualification.name)}
      </p>
      {related ? (
        <div className="flex flex-col gap-1.5">
          <p className="m-0 flex items-center gap-1.5 text-13 font-semibold text-navy">
            <Icon name="sparkle" />
            {copy.noCenterRelated(rangeKm)}
          </p>
          <CenterRow
            center={related.center}
            code={related.qualification.code}
            qualification={related.qualification.name}
            onSelect={onSelect}
          />
        </div>
      ) : (
        !hasReference && <p className={note}>{copy.noCenterPlace}</p>
      )}
      {sector && (
        <Link
          to={`${paths.qualifications}?sector=${encodeURIComponent(sector)}`}
          className={cx(button({ variant: 'tertiary', height: 38, text: 14 }), 'self-start')}
        >
          {copy.noCenterSector(sector)}
          <Icon name="arrowRight" />
        </Link>
      )}
      <p className={note}>{copy.noCenterAsk}</p>
    </div>
  )
}

/**
 * "How far can you go?" as one control: Near me, Travel farther or Relocate, and the learner's own km under them. The
 * own km selects the answer it falls in (up to 10 km is Near me) and shows under it, so the answer and the distance
 * always agree. Relocate is any distance. The same in the results and under Filters on the map.
 */
function ReachPicker({ compact = false }: { compact?: boolean }) {
  const copy = useCopy().explore.results.range
  const rangeKm = useExploreStore((state) => state.rangeKm)
  const relocate = useExploreStore((state) => state.relocate)
  const { setReach } = useExploreStore.getState()
  const current = reachOf(rangeKm, relocate)
  const choices: { reach: Reach; label: string; hint: string; icon: IconName }[] = [
    { reach: 'near', label: copy.near, hint: copy.nearHint, icon: 'pin' },
    { reach: 'farther', label: copy.farther, hint: copy.fartherHint, icon: 'car' },
    { reach: 'relocate', label: copy.relocate, hint: copy.relocateHint, icon: 'plane' },
  ]
  // The learner's own km, when it isn't the answer's own radius: shown under the answer it falls in.
  const ownKm = !relocate && current !== 'relocate' && rangeKm !== REACH_KM[current]
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label={copy.heading} className="grid grid-cols-3 gap-2">
        {choices.map((choice) => (
          <ToggleButton
            key={choice.reach}
            isSelected={choice.reach === current}
            onChange={() => setReach(choice.reach)}
            className={cx(
              'group flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-12 border border-border bg-page px-1.5 text-center',
              compact ? 'min-h-[76px] py-2' : 'min-h-[92px] py-2.5',
              'transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out motion-reduce:transition-none',
              // Lifts 2px under the pointer, and presses back down on click.
              'data-hovered:border-hover-border data-hovered:bg-surface data-hovered:shadow-[0_6px_14px_-6px_rgb(var(--track-shadow-rgb)/0.3)] motion-safe:data-hovered:-translate-y-0.5',
              'data-pressed:bg-soft motion-safe:data-pressed:translate-y-0 motion-safe:data-pressed:scale-[0.98]',
              'data-focus-visible:outline-3 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus',
              'data-selected:border-navy data-selected:bg-navy data-selected:shadow-[0_4px_12px_-4px_rgb(var(--track-shadow-rgb)/0.45)]',
            )}
          >
            <span
              aria-hidden="true"
              className={cx(
                'grid place-items-center rounded-full bg-tint text-blue transition-colors duration-150 group-data-selected:bg-surface/15 group-data-selected:text-surface',
                compact ? 'size-7' : 'size-8',
              )}
            >
              <Icon name={choice.icon} size={compact ? '0.95rem' : '1.05rem'} />
            </span>
            <span className="text-13 leading-tight font-semibold text-navy group-data-selected:text-surface">
              {choice.label}
            </span>
            <span className="text-12 leading-tight text-muted tabular-nums group-data-selected:text-surface/80">
              {ownKm && choice.reach === current ? copy.option(rangeKm) : choice.hint}
            </span>
          </ToggleButton>
        ))}
      </div>
      <CustomKmField value={ownKm ? rangeKm : null} />
    </div>
  )
}

/**
 * "How far can you go?" as a pill in the search bar: the answer and its km ("Near me · 10 km"), opening the same
 * picker in a popover. The guided cards follow it, so it is never a step of its own after a search.
 */
export function ReachPill({ className }: { className?: string }) {
  const copy = useCopy().explore.results.range
  const rangeKm = useExploreStore((state) => state.rangeKm)
  const relocate = useExploreStore((state) => state.relocate)
  const answers = useExploreStore((state) => state.rangeAnswers)
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(answers)
  // An answer chosen in the popover closes it.
  if (answers !== seen) {
    setSeen(answers)
    if (open) setOpen(false)
  }
  const current = reachOf(rangeKm, relocate)
  const label = { near: copy.near, farther: copy.farther, relocate: copy.relocate }[current]
  const hint = relocate ? copy.relocateHint : copy.option(rangeKm)
  return (
    <DialogTrigger isOpen={open} onOpenChange={setOpen}>
      <Button
        aria-label={`${copy.heading} ${label} · ${hint}`}
        className={cx(
          'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-13 font-semibold text-navy',
          'data-focus-visible:outline-3 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus data-hovered:border-navy',
          className,
        )}
      >
        <Icon name="distance" size="0.95rem" className="text-blue" />
        <span>
          {label} <span className="font-normal text-muted tabular-nums">· {hint}</span>
        </span>
        <Icon name="chevron" size="0.8rem" className="text-muted" />
      </Button>
      <Popover
        placement="top"
        offset={8}
        className="w-[min(22rem,calc(100vw-1.5rem))] rounded-14 border border-border bg-surface p-3 shadow-[0_18px_40px_-10px_rgb(var(--track-shadow-rgb)/0.34)] outline-none"
      >
        <Dialog aria-label={copy.heading} className="flex flex-col gap-2 outline-none">
          <ReachPicker compact />
        </Dialog>
      </Popover>
    </DialogTrigger>
  )
}

/** The learner's own distance, CUSTOM_KM.min to .max km, set with Set or Enter. A km turns Relocate off. */
function CustomKmField({ value }: { value: number | null }) {
  const copy = useCopy().explore.results.range
  const { setRange } = useExploreStore.getState()
  const inputId = useId()
  const errorId = useId()
  const [text, setText] = useState(value === null ? '' : String(value))
  const [error, setError] = useState(false)
  // A km set elsewhere (the other copy of this control, or an answer pressed) shows here too.
  const [seen, setSeen] = useState(value)
  if (seen !== value) {
    setSeen(value)
    setText(value === null ? '' : String(value))
    setError(false)
  }
  const apply = () => {
    const km = customKm(Number(text.trim() || NaN))
    if (km === null) {
      setError(true)
      return
    }
    setError(false)
    setText(String(km))
    setRange(km)
  }
  return (
    <form
      className="mt-1 flex flex-col gap-2"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        apply()
      }}
    >
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <label htmlFor={inputId} className="text-12 font-semibold text-muted">
          {copy.custom}
        </label>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={CUSTOM_KM.min}
            max={CUSTOM_KM.max}
            step={1}
            value={text}
            placeholder={`${CUSTOM_KM.min}–${CUSTOM_KM.max}`}
            aria-label={copy.customLabel}
            aria-invalid={error || undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => {
              setText(event.target.value)
              if (error) setError(false)
            }}
            className={cx(
              'min-h-11 w-full rounded-10 border bg-surface pr-10 pl-3 text-15 text-navy tabular-nums placeholder:text-muted focus:border-blue focus:outline-none',
              '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
              error ? 'border-warn-ink' : 'border-hover-border',
            )}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-13 text-muted"
          >
            km
          </span>
        </div>
        <Button type="submit" className={button({ variant: 'secondary', height: 44, snug: true })}>
          {copy.customApply}
        </Button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="m-0 text-12 text-warn-ink">
          {copy.customError(CUSTOM_KM.min, CUSTOM_KM.max)}
        </p>
      )}
    </form>
  )
}

/**
 * "How far can you go?" (ReachPicker), asked after a search, before the results, and again when the learner presses
 * "Change" on a qualification with no center in range. The same control is under Filters on the map.
 */
function RangeStep() {
  const copy = useCopy().explore.results.range
  const asking = useExploreStore((state) => state.askingRange)
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Brought into view and focused, so a keyboard or screen-reader user lands on the question.
  useEffect(() => {
    if (!asking) return
    headingRef.current?.focus()
    headingRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [asking])
  if (!asking) return null
  return (
    <section
      aria-labelledby="explore-range-heading"
      className="flex flex-col gap-3 rounded-14 border border-border bg-surface p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3
          id="explore-range-heading"
          ref={headingRef}
          tabIndex={-1}
          className={cx(heading, 'flex items-center gap-1.5 outline-none')}
        >
          <Icon name="distance" className="text-blue" />
          {copy.heading}
        </h3>
        <InfoPopover label={copy.info} paragraphs={copy.infoBody} />
      </div>
      <ReachPicker />
    </section>
  )
}

/**
 * "How far can you go?" once answered, folded to one line: the question, the answer and its radius, and Change, which
 * opens the full question again.
 */
function RangeSummary() {
  const copy = useCopy().explore.results
  const rangeKm = useExploreStore((state) => state.rangeKm)
  const relocate = useExploreStore((state) => state.relocate)
  const { changeRange } = useExploreStore.getState()
  const current = reachOf(rangeKm, relocate)
  const answers: Record<Reach, { label: string; icon: IconName }> = {
    near: { label: copy.range.near, icon: 'pin' },
    farther: { label: copy.range.farther, icon: 'car' },
    relocate: { label: copy.range.relocate, icon: 'plane' },
  }
  const answer = answers[current]
  // The exact radius (the learner's own km, too), or "Any distance" for Relocate.
  const hint = relocate ? copy.range.relocateHint : copy.range.option(rangeKm)
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-12 border border-border bg-surface py-1.5 pr-1.5 pl-3">
      <Icon name="distance" className="shrink-0 text-blue" />
      <p className="m-0 flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 text-13 leading-tight">
        <span className="text-muted">{copy.range.heading}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-navy">
          <Icon name={answer.icon} size="0.9rem" className="text-blue" />
          {answer.label}
          <span className="font-normal text-muted tabular-nums">· {hint}</span>
        </span>
      </p>
      <Button
        className={cx(button({ variant: 'tertiary', height: 36, snug: true }), 'shrink-0')}
        onPress={changeRange}
        aria-label={copy.changeRangeLabel(relocate ? Infinity : rangeKm)}
      >
        {copy.changeRange}
      </Button>
    </div>
  )
}

/** How long the loader stays after each answer to "How far can you go?". None in tests, which don't wait for it. */
export const RANGE_LOADER = { ms: import.meta.env.MODE === 'test' ? 0 : 650 }

/**
 * True for a moment after each answer to "How far can you go?" (an answer the same as before, too), so the learner
 * sees the results being redone for their distance rather than a list that silently changed.
 */
function useRangeLoader() {
  const answers = useExploreStore((state) => state.rangeAnswers)
  const [seen, setSeen] = useState(answers)
  const [loading, setLoading] = useState(false)
  if (answers !== seen) {
    setSeen(answers)
    if (RANGE_LOADER.ms > 0) setLoading(true)
  }
  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => setLoading(false), RANGE_LOADER.ms)
    return () => window.clearTimeout(timer)
  }, [loading, answers])
  return loading
}

/** A spinner and its line, over three placeholder rows shaped like the ranked centers to come. */
function ResultsLoader({ label }: { label: string }) {
  return (
    <div
      role="status"
      data-testid="results-loader"
      className={cx('flex flex-col gap-2 rounded-14 border border-border bg-surface p-3', floating)}
    >
      <p className="m-0 flex items-center gap-2 text-13 font-semibold text-navy">
        <span
          aria-hidden="true"
          className="size-4 flex-none animate-spin rounded-full border-2 border-blue/25 border-t-blue"
        />
        {label}
      </p>
      <div aria-hidden="true" className="flex flex-col gap-1.5">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex animate-shimmer items-start gap-2.5 rounded-10 bg-soft px-2.5 py-2.5"
            style={{ animationDelay: `${row * 0.15}s` }}
          >
            <span className="size-6 flex-none rounded-full bg-chip" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className={cx('h-3.5 rounded-full bg-chip', row === 0 ? 'w-3/4' : 'w-2/3')} />
              <span className="h-3 w-1/3 rounded-full bg-chip" />
              <span className="h-3 w-1/2 rounded-full bg-chip" />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * The core of the results: the centers for the qualification in focus, ranked for the learner, best first. Each says
 * its main reason, its distance and travel time, and any scholarship and demand tags; the first is "Recommended".
 * Pressed, a center opens on the map with its pin highlighted. The travel times are estimates, so the list is
 * labelled as sample data.
 */
export function RankedCenters({
  explore,
  kind,
  onSelect,
}: {
  explore: Explore
  /** Only this kind, on the Get certified or Train tab. */
  kind?: CenterKind
  onSelect: (id: string, code?: string) => void
}) {
  const en = useCopy()
  const copy = en.explore.ranked
  const headingId = useId()
  const { demandCode: code, reference, rangeKm, focusName } = explore
  if (!code) return null
  const items = explore.ranked.filter((item) => !kind || item.center.kind === kind)
  const recommended = new Set(explore.recommendedIds)
  const signedIn = explore.passportStatus === 'loaded'

  return (
    <section
      aria-labelledby={headingId}
      data-testid="ranked-centers"
      className={cx('flex flex-col gap-2 rounded-14 border border-border bg-surface p-3', floating)}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-0.5">
          <h3 id={headingId} className={cx(heading, 'flex items-center gap-1.5')}>
            <Icon name="star" className="text-[#b45309]" />
            {copy.heading}
          </h3>
          {reference && items.length > 0 && (
            // A disclaimer beside the heading: how the ranking works and that travel times are estimates, behind
            // the "i" button so the list is not followed by a paragraph every time.
            <InfoPopover
              label={en.explore.info.ranking}
              paragraphs={[signedIn ? copy.howSignedIn : copy.how, copy.sampleNote]}
              className="-my-1.5"
            />
          )}
        </div>
        {focusName && <p className={cx(note, 'mt-0.5')}>{copy.for(focusName)}</p>}
      </div>
      {!reference ? (
        <p className={note}>{copy.needPlace}</p>
      ) : !items.length ? (
        <p className={note}>{copy.none}</p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
          {items.map((item, index) => (
            <li key={item.center.id}>
              <RankedRow
                item={item}
                rank={index + 1}
                top={index === 0}
                starred={recommended.has(item.center.id)}
                rangeKm={rangeKm}
                onSelect={() => onSelect(item.center.id, code)}
              />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

/**
 * An assessment center's reason line: its distance band and distance, then its strongest component ("Near · 18 km ·
 * Open schedule with seats"). A center without an open schedule says so, so a nearer one without seats winning reads
 * as the distance band, not as a better schedule.
 */
function assessmentWhy(
  why: AssessmentWhy,
  km: number,
  center: Center,
  copy: ReturnType<typeof useCopy>['explore']['ranked']['assessment'],
): string {
  const strongest =
    why.strongest === 'schedule'
      ? copy.schedule[why.schedule]
      : why.strongest === 'demand'
        ? copy.demand(center.region || center.regionCode || '')
        : copy[why.strongest]
  const noSchedule =
    why.strongest !== 'schedule' &&
    (why.schedule === 'accredited' || why.schedule === 'full' || why.schedule === 'none')
  return [
    copy.bands[why.band](km),
    strongest,
    ...(noSchedule ? [copy.schedule[why.schedule]] : []),
  ].join(' · ')
}

/** One ranked center: its place in the list, its name and kind, why it ranks there, and "6 km · about 20 min · tags". */
function RankedRow({
  item,
  rank,
  top,
  starred,
  rangeKm,
  onSelect,
}: {
  item: RankedCenter
  rank: number
  top: boolean
  /** Recommended for the qualification in focus, as its pin is starred: the top row says so in words already. */
  starred: boolean
  rangeKm: number
  onSelect: () => void
}) {
  const copy = useCopy().explore.ranked
  const serverText = useServerText()
  const { center, minutes, reason } = item
  // Ranked by the server's service score: its own reasons (the first two), never a template.
  const serverWhy = (item.why ?? []).slice(0, SERVER_REASONS_SHOWN).map(serverText).join(' · ')
  const why =
    reason === 'assessment'
      ? item.assessment && center.distanceKm !== null
        ? assessmentWhy(item.assessment, roundKm(center.distanceKm), center, copy.assessment)
        : copy.reasons.inRange(rangeKm)
      : reason === 'service'
        ? serverWhy || copy.reasons.inRange(rangeKm)
        : reason === 'unconfirmed'
          ? copy.reasons.inRange(rangeKm)
          : reason === 'demand'
            ? copy.reasons.demand(center.region || center.regionCode || '')
            : reason === 'inRange' || reason === 'outside'
              ? copy.reasons[reason](rangeKm)
              : copy.reasons[reason]
  const needsVerification = item.verificationWarnings !== undefined || reason === 'unconfirmed'
  const verificationDetails = (
    item.verificationWarnings ??
    (reason === 'unconfirmed' ? item.why : []) ??
    []
  )
    .slice(0, SERVER_REASONS_SHOWN)
    .map(serverText)
    .join(' · ')
  const trip = [
    ...(center.distanceKm !== null ? [copy.km(roundKm(center.distanceKm))] : []),
    ...(minutes !== null ? [copy.about(travelTime(minutes))] : []),
  ].join(' · ')
  // The recommended center's (i): why it comes first, in full (every server reason, not just the two shown).
  const allServerWhy = reason === 'service' ? (item.why ?? []).map(serverText) : []
  const whyParagraphs = top
    ? [
        copy.why.first,
        ...(allServerWhy.length ? allServerWhy.map((text) => `${text}.`) : [`${why}.`]),
        ...(trip ? [copy.why.trip(trip)] : []),
        ...(item.scholarship ? [copy.why.scholarship] : []),
        ...(item.demand && reason !== 'demand'
          ? [copy.why.demand(center.region || center.regionCode || '')]
          : []),
        ...(item.ready ? [copy.why.ready] : []),
        ...(needsVerification ? [copy.why.unconfirmed] : []),
      ]
    : []
  return (
    // The recommended center pulses softly (not at all with reduced motion), and its (i) sits beside the row's
    // button, not in it, so it opens on its own and never gets in the way of opening the center.
    <div className={cx('relative rounded-10', top && 'animate-recommend-pulse')}>
      <Button
        onPress={onSelect}
        data-testid="ranked-center"
        className={cx(
          'group flex w-full cursor-pointer items-start gap-2.5 rounded-10 border px-2.5 py-2 text-left data-focus-visible:outline-3 data-focus-visible:outline-focus',
          top ? 'border-warn-ink/35 bg-warn-bg' : 'border-transparent bg-soft',
          lift,
          'data-hovered:border-hover-border data-hovered:bg-surface data-hovered:shadow-[0_6px_14px_-6px_rgb(var(--track-shadow-rgb)/0.3)] data-pressed:scale-[0.99]',
        )}
      >
        <span
          aria-hidden="true"
          className={cx(
            'mt-0.5 grid size-6 flex-none place-items-center rounded-full text-12 font-bold text-white',
            kindFill[center.kind],
          )}
        >
          {rank}
        </span>
        <span className={cx('min-w-0 flex-1', top && 'pr-7')}>
          {top && (
            <span className={cx(tag, 'mb-1 bg-[#fdecc8] py-0.5 font-bold text-[#7a4a05]')}>
              <Icon name="star" />
              {copy.top}
            </span>
          )}
          <span className="block text-14 leading-[1.35] font-semibold wrap-anywhere text-navy">
            {center.name}
            {starred && !top && (
              <Icon
                name="star"
                label={copy.top}
                className="ml-1.5 inline-block align-[-2px] text-[#b45309]"
              />
            )}
          </span>
          <span className="mt-0.5 flex items-center gap-1 text-12 font-semibold text-muted">
            <Icon name={kindIcon[center.kind]} className={kindColor[center.kind]} />
            {copy.kinds[center.kind]}
            {center.city ? ` · ${center.city}` : ''}
          </span>
          <span
            data-testid="ranked-reason"
            className="mt-1 block text-13 leading-[1.4] font-semibold text-ink"
          >
            {why}
          </span>
          {needsVerification && (
            <span
              data-testid="ranked-warning"
              className="mt-1 block text-12 leading-[1.4] text-warn-ink"
            >
              <Icon name="info" className="mr-1 inline-block align-text-bottom" />
              {copy.reasons.unconfirmed}
              {verificationDetails ? ` · ${verificationDetails}` : ''}
            </span>
          )}
          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-13 leading-[1.4] text-muted">
            {trip && <span data-testid="ranked-trip">{trip}</span>}
            {item.score !== undefined && (
              <span
                data-testid="ranked-score"
                className={cx(tag, 'bg-tint text-blue tabular-nums')}
              >
                {copy.score(item.score)}
              </span>
            )}
            {item.scholarship && (
              <span className={cx(solidTag, 'bg-scholarship-fill py-0.5')}>
                <Icon name="learn" />
                {copy.scholarship}
              </span>
            )}
            {item.demand && (
              <span className={cx(tag, 'bg-good-bg text-good-ink')}>
                <Icon name="briefcase" />
                {copy.demand}
              </span>
            )}
            {item.ready && (
              <span className={cx(tag, 'bg-tint text-blue')}>
                <Icon name="award" />
                {copy.ready}
              </span>
            )}
          </span>
        </span>
        <Icon
          name="chevron"
          className={cx(
            'flex-none -rotate-90 text-muted transition-transform duration-200 group-data-hovered:translate-x-0.5 group-data-hovered:text-blue',
            top ? 'self-center' : 'mt-1',
          )}
        />
      </Button>
      {top && (
        <InfoPopover
          label={copy.why.label}
          paragraphs={whyParagraphs}
          className="absolute top-0.5 right-0.5"
        />
      )}
    </div>
  )
}

/** After a search: tabs, then Get certified and Train in the order the learner's words suggest, or Demand. */
export function ResultsPanel({
  explore,
  view,
  onView,
  onSelect,
  onRegion,
  onGuidedBack,
}: {
  explore: Explore
  view: View
  onView: (view: View) => void
  onSelect: (id: string, code?: string) => void
  /** A "where it's in demand" card: the page filters the list to that region. */
  onRegion: (regionCode: string) => void
  /** Back from a card's centers to the guided cards. */
  onGuidedBack: () => void
}) {
  const en = useCopy()
  const copy = en.explore.results
  const asking = useExploreStore((state) => state.askingRange)
  const guidedFocus = useExploreStore((state) => state.guidedFocus)
  const rangeLoading = useRangeLoader()
  const { search, matches, centers, reference } = explore
  if (!search) return null
  if (!matches.length && view !== 'demand') {
    return (
      <p role="status" className="m-0 rounded-12 bg-panel p-3 text-14 leading-[1.5] text-ink">
        {copy.noMatch}
      </p>
    )
  }
  // The goal, then the qualification chips, then "How far can you go?", then the results: until it's answered, the
  // question stands alone. Asked even before there is a place: arriving from Find my pathway opens it straight away.
  if (asking && view !== 'demand') {
    return (
      <div className="flex flex-col gap-3">
        {!reference && (
          <p className="m-0 rounded-10 bg-tint px-3 py-2 text-13 text-navy">{copy.needPlace}</p>
        )}
        <RangeStep />
      </div>
    )
  }
  // Back to the guided cards, first in the loader and the list alike, so the distance line after it stays put (and
  // keeps a press that started on it) when the list replaces the loader.
  const backToCards = guidedFocus && (
    <Button
      className={cx(button({ variant: 'tertiary', height: 36, snug: true }), 'self-start')}
      onPress={onGuidedBack}
    >
      <Icon name="chevron" className="rotate-90" />
      {en.explore.guided.back}
    </Button>
  )
  if ((explore.listingsLoading || rangeLoading) && view !== 'demand') {
    return (
      <div className="flex flex-col gap-3">
        {backToCards}
        <RangeSummary />
        <ResultsLoader
          label={explore.listingsLoading ? en.training.results.loading : copy.updating}
        />
      </div>
    )
  }
  // First the guided cards (TRACK's pick and why); a card opens the centers below, with Back to the cards.
  if (!guidedFocus && view !== 'demand') {
    return (
      <GuidedResults
        explore={explore}
        onWiden={(km) => useExploreStore.getState().setRange(km)}
        onRegion={onRegion}
      />
    )
  }

  const { rangeKm } = explore
  const assess = cardsFor('assessment', matches, centers, rangeKm)
  const train = cardsFor('training', matches, centers, rangeKm)
  const chipCodes = explore.picked.length
    ? new Set(explore.allMatches.map((match) => match.qualification.code))
    : undefined
  const relatedFor = (kind: CenterKind, card: QualificationCard) =>
    relatedWithin({
      kind,
      match: card.match,
      matches,
      nearby: explore.nearbyCenters,
      catalog: explore.catalog,
      rangeKm,
      // Narrowed by chips, the other chips are already in sight: suggest something new instead.
      exclude: chipCodes,
    })
  const focus = { code: explore.demandCode, recommended: new Set(explore.recommendedIds) }
  // The highest-ranked match whose CORE units the learner's certificates show (the server's next step), even when
  // it isn't the first match. Self-declared skills alone never make one.
  const readiness = matches
    .map(({ qualification }) => ({
      qualification: qualification.name,
      fit: explore.fits.get(qualification.code) ?? null,
    }))
    .find(
      (item): item is Readiness =>
        item.fit !== null &&
        (ASSESS_FIRST.has(item.fit.next_step) || item.fit.next_step === 'gap_training'),
    )
  const assessFirst = readiness !== undefined && ASSESS_FIRST.has(readiness.fit.next_step)
  const order: CenterKind[] =
    assessFirst || (!readiness && firstKind(search.query) !== 'training')
      ? ['assessment', 'training']
      : ['training', 'assessment']
  const shown = view === 'all' ? order : view === 'demand' ? [] : [view]
  // A tab counts the centers it would pin (as the filter count does, so within range when there is a place), not
  // the qualifications listed under it.
  const centerCount = (cards: readonly QualificationCard[]) =>
    new Set(
      cards.flatMap((card) =>
        countedCenters(card.centers, Boolean(reference), rangeKm).map((center) => center.id),
      ),
    ).size
  const tabs: { view: View; label: string; icon: IconName; count?: number }[] = [
    { view: 'all', label: copy.tabs.all, icon: 'grid' },
    { view: 'assessment', label: copy.tabs.assess, icon: 'award', count: centerCount(assess) },
    { view: 'training', label: copy.tabs.train, icon: 'learn', count: centerCount(train) },
    { view: 'demand', label: copy.tabs.demand, icon: 'briefcase' },
  ]

  return (
    <div className="flex flex-col gap-4">
      {backToCards}
      {view !== 'demand' && <RangeSummary />}
      {/* An underlined tab row: icon and label sit on one line, the chosen view is navy with a bar beneath it.
          Labels never truncate; when the row is narrow the icons drop out first. */}
      <div className="@container/tabs">
        <div
          role="group"
          aria-label={copy.tabs.label}
          className="flex items-stretch gap-1 border-b border-line"
        >
          {tabs.map((tab) => (
            <ToggleButton
              key={tab.view}
              isSelected={view === tab.view}
              onChange={() => onView(tab.view)}
              aria-label={
                tab.count === undefined ? undefined : copy.tabs.counted(tab.label, tab.count)
              }
              className={cx(
                'group relative flex min-h-11 flex-auto shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-t-10 border-0 bg-transparent px-2',
                'text-13 font-semibold whitespace-nowrap text-muted',
                'transition-colors duration-150 ease-out',
                'data-hovered:text-navy data-selected:text-navy',
                'data-focus-visible:outline-3 data-focus-visible:-outline-offset-3 data-focus-visible:outline-focus',
              )}
            >
              <Icon
                name={tab.icon}
                size="1rem"
                className="hidden shrink-0 @min-[27rem]/tabs:block"
              />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  aria-hidden="true"
                  className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-chip px-1.5 text-11 leading-none font-bold text-muted tabular-nums transition-colors duration-150 group-data-hovered:text-navy group-data-selected:bg-navy group-data-selected:text-surface"
                >
                  {tab.count.toLocaleString()}
                </span>
              )}
              {/* Hover previews the bar in the line color; the chosen tab fills it navy. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-2 -bottom-px h-0.75 origin-center scale-x-0 rounded-full bg-line transition-transform duration-200 ease-out group-data-hovered:scale-x-100 group-data-selected:scale-x-100 group-data-selected:bg-navy motion-reduce:transition-none"
              />
            </ToggleButton>
          ))}
        </div>
      </div>
      <h2 className="sr-only">{copy.heading}</h2>
      {!reference && view !== 'demand' && (
        <p className="m-0 rounded-10 bg-tint px-3 py-2 text-13 text-navy">{copy.needPlace}</p>
      )}

      {view !== 'demand' && <PlaceEmpty explore={explore} onSelect={onSelect} />}
      {/* The ranked list comes first: the answer to "where should I go, and why?". A picked place without a center
          says so above instead. */}
      {view !== 'demand' && !(explore.place && !explore.placeSupply.length) && (
        <RankedCenters
          explore={explore}
          kind={view === 'all' ? undefined : view}
          onSelect={onSelect}
        />
      )}
      {shown.map((kind, index) => (
        <Group
          key={kind}
          kind={kind}
          first={view !== 'all' || index === 0}
          cards={kind === 'assessment' ? assess : train}
          hasReference={reference !== null}
          rangeKm={rangeKm}
          relatedFor={relatedFor}
          focus={focus}
          readiness={(kind === 'assessment') === assessFirst ? readiness : undefined}
          scholarshipOnly={explore.scholarshipOnly}
          noCenter={
            matches[0] && (kind === 'assessment' ? assess : train).length === 0
              ? {
                  match: matches[0],
                  related: reference
                    ? relatedFor(kind, { match: matches[0] } as QualificationCard)
                    : null,
                }
              : null
          }
          onSelect={onSelect}
        />
      ))}
      {view === 'demand' && <DemandPanel explore={explore} />}
      {/* Where the results come from, folded behind one button. The demand views list records, not trips, so they
          leave out the travel-time note. "Automatic" already says to confirm with the center, so the suggestion
          note is not repeated under it. */}
      <InfoPopover
        showLabel
        label={en.explore.info.results}
        className="self-start"
        paragraphs={[
          ...(reference && view !== 'demand' ? [en.explore.notes.times] : []),
          en.explore.notes.automatic,
        ]}
      />
    </div>
  )
}

export interface CenterContact {
  key: string
  href: string
  icon: IconName
  label: string
  value: string
  external?: boolean
}

/**
 * What a center's card and preview show: the qualifications it lists (those matching the search first), the one its
 * readiness check is for, its point, whether a scholarship is open, and each way to get in touch.
 */
export function useCenterDetails(center: Center, code: string | null, codes: ReadonlySet<string>) {
  const copy = useCopy().explore.card
  const openPathway = useOpenPathway()
  // The center's whole offering once it's loaded; until then (or if it fails) what the search already found.
  const offerings = useQuery(offeringsQuery(center)).data
  const listings = [...center.programs, ...center.schedules, ...(offerings ?? [])]
  // An assessment center's accreditations are codes only: the catalog names them.
  const catalog = useQuery({ ...qualificationsQuery, enabled: center.accredited.length > 0 }).data
  const accredited = center.accredited.flatMap((accreditedCode) => {
    const qualification = catalog?.find((item) => item.code === accreditedCode)
    return qualification ? [{ code: qualification.code, name: qualification.name }] : []
  })
  // Every qualification the center offers, those matching the learner's search first (Card 2).
  const offered = [
    ...new Map([
      ...accredited.map((qualification) => [qualification.code, qualification] as const),
      ...listings.map((listing) => [listing.qualification.code, listing.qualification] as const),
    ]).values(),
  ]
  const matches = (qualification: { code: string }) => codes.has(qualification.code)
  const listedFor = [...offered.filter(matches), ...offered.filter((q) => !matches(q))]
  // The readiness check is for the qualification the card was opened from, or else the first one listed here.
  const readiness = openPathway
    ? (listedFor.find((qualification) => qualification.code === code) ??
      listedFor.find(matches) ??
      listedFor[0])
    : undefined
  const point =
    center.latitude !== null && center.longitude !== null
      ? { latitude: center.latitude, longitude: center.longitude }
      : null
  const scholarships = center.programs.filter(
    (program) => program.scholarship_open && (!codes.size || codes.has(program.qualification.code)),
  )
  const scholarship = scholarships.length > 0
  // Each way to get in touch shows its number or address, as the map's popup does.
  const contacts: CenterContact[] = []
  // Each number listed gets its own row, so each one dials on its own.
  for (const phone of center.phone ? splitPhones(center.phone) : [])
    contacts.push({
      key: `call-${phone.tel}`,
      href: `tel:${phone.tel}`,
      icon: 'phone',
      label: copy.call,
      value: phone.text,
    })
  if (center.email)
    contacts.push({
      key: 'email',
      href: `mailto:${center.email}`,
      icon: 'mail',
      label: copy.email,
      value: center.email,
    })
  if (center.website)
    contacts.push({
      key: 'website',
      href: center.website,
      icon: 'globe',
      label: copy.website,
      value: center.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      external: true,
    })
  return { openPathway, listedFor, matches, readiness, point, scholarship, contacts }
}

/** The chosen center: where it is, what it was listed for, the readiness check, and how to get there or get in touch. */
export function CenterCard({
  center,
  code,
  codes,
  canRoute,
  routeFrom,
  config,
  verdict,
  onBack,
  onRoute,
  onHideRoute,
}: {
  center: Center
  /** The qualification whose card it was opened from; from the map, none. */
  code: string | null
  codes: ReadonlySet<string>
  canRoute: boolean
  /** The learner's location, when routes by car, bike and on foot can be loaded from it. */
  routeFrom: Point | null
  config: ClientConfig | undefined
  /** What the verdict card weighs the center with; without it, no card. */
  verdict?: VerdictSource
  onBack: () => void
  onRoute: () => void
  /** Clears the drawn route, so every center is back on the map. */
  onHideRoute: () => void
}) {
  const en = useCopy()
  const copy = en.explore.card
  const search = useExploreStore((state) => state.search)
  const { openPathway, listedFor, matches, readiness, point, scholarship, contacts } =
    useCenterDetails(center, code, codes)
  const directions = cx(button({ variant: 'primary', height: 44 }), 'w-full')
  // Keep the list's estimate visible; the route below explains its different method and rounded starting point.
  const routed = Boolean(routeFrom && point && config?.routing_enabled)
  // The last step of a search: once the learner has seen the route (or opened Google Maps), ask how it went. It stays
  // after the route is hidden, and takes the place of the "Was this helpful?" strip so they're asked once.
  const [visitAskedFor, setVisitAskedFor] = useState<string | null>(null)
  const askVisit = routed || visitAskedFor === center.id
  const visitAsked = () => setVisitAskedFor(center.id)

  return (
    <article className="flex flex-col gap-3">
      <Button
        className={cx(
          button({ variant: 'pill', height: 44, text: 14, snug: true }),
          'group shadow-sm self-start motion-reduce:transition-none',
        )}
        onPress={onBack}
      >
        <Icon
          name="arrowLeft"
          className="transition-transform duration-200 group-data-hovered:-translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
        />
        {copy.back}
      </Button>

      <div className={cx('overflow-hidden rounded-16 border border-border bg-surface', floating)}>
        {/* A band in the kind's map color: which kind of center, its name, and how far. */}
        <div
          className={cx('flex flex-col gap-2 px-4 pt-4 pb-3.5 text-white', kindBand[center.kind])}
        >
          <p className="m-0 flex items-center gap-2 text-12 font-bold tracking-[0.06em] uppercase">
            <span className="grid size-8 place-items-center rounded-full bg-white/20">
              <Icon name={kindIcon[center.kind]} size="1.05rem" />
            </span>
            {center.kind === 'training' ? copy.training : copy.assessment}
          </p>
          <h2 className="m-0 text-18 leading-[1.3] font-bold wrap-anywhere">{center.name}</h2>
          <p className="m-0 flex items-center gap-1.5 text-14 text-white/90">
            <Icon name="pin" className="flex-none" />
            {placeLabel(center)}
          </p>
          <TripMeta center={center} className="text-white/90" withPlace={false} />
          {center.distanceKm !== null && (
            <p className="m-0 text-12 text-white/90">{en.training.routes.estimateLabel}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 p-4">
          {/* How good a pick it is, and why: once the route has drawn, or at once without one. */}
          <CenterVerdict
            center={center}
            code={code}
            source={verdict}
            qualifications={listedFor}
            waitForRoute={routed}
          />
          <FoldedProvenance value={center.provenance} />
          {!askVisit && (
            <CenterSuggestionFeedback
              center={center}
              qualificationCode={code ?? undefined}
              goal={search?.chosen ? undefined : search?.query}
              scope={search?.feedbackScope}
            />
          )}
          {(center.kind === 'assessment' || scholarship) && (
            <div className="flex flex-wrap gap-1.5">
              {center.kind === 'assessment' ? (
                <span className={cx(solidTag, 'bg-[#0f766e]')}>
                  <Icon name="award" />
                  {copy.leadsToNc}
                </span>
              ) : (
                <>
                  <span className={cx(solidTag, 'bg-scholarship-fill')}>
                    <Icon name="learn" />
                    {en.explore.results.scholarship}
                  </span>
                </>
              )}
            </div>
          )}
          {listedFor.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <p className="m-0 flex items-center gap-1.5 text-13 font-semibold text-navy">
                <Icon name="book" />
                {copy.listedFor}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {listedFor.map((qualification) => (
                  <span
                    key={qualification.code}
                    className={cx(
                      tag,
                      'py-1',
                      matches(qualification) || qualification.code === readiness?.code
                        ? 'bg-tint text-blue ring-1 ring-pill-border'
                        : 'bg-chip text-navy',
                    )}
                  >
                    {matches(qualification) && (
                      <Icon name="check" label={copy.matchesSearch} className="flex-none" />
                    )}
                    {qualification.name}
                  </span>
                ))}
              </div>
            </div>
          )}
          {center.address && (
            <p className="m-0 flex items-start gap-2 text-13 leading-[1.5] text-ink">
              <Icon name="pin" className="mt-0.5 flex-none text-muted" label={copy.address} />
              {center.address}
            </p>
          )}
          {/* No source records how easy a center is to reach (transport, landmarks), so it says so. */}
          <p className="m-0 flex items-start gap-2 text-13 leading-[1.5] text-ink">
            <Icon name="route" className="mt-0.5 flex-none text-muted" />
            <span>
              <span className="font-semibold">{copy.reach}:</span>{' '}
              <span className="text-muted">{copy.notProvided}</span>
            </span>
          </p>

          {/* By car, bike and on foot from the learner's location: the routes the map draws. */}
          {routed && routeFrom && point && (
            <div className="flex flex-col gap-2 rounded-12 bg-panel p-3">
              <p className="m-0 flex items-center gap-1.5 text-13 font-semibold text-navy">
                <Icon name="route" />
                {copy.travel}
              </p>
              <RoutePanel from={routeFrom} to={point} explainEstimate />
            </div>
          )}

          {/* Get directions draws the route on the map, animated out to the center, and hides it again. Without the
              learner's location it hands off to Google Maps in a new tab (US-0001 AC3). */}
          {point && canRoute && config?.routing_enabled ? (
            <>
              <Button
                className={directions}
                onPress={
                  routed
                    ? () => {
                        visitAsked()
                        onHideRoute()
                      }
                    : onRoute
                }
              >
                <Icon name={routed ? 'close' : 'directions'} />
                {routed ? copy.hideRoute : copy.directions}
              </Button>
              <a
                className={cx(button({ variant: 'tertiary', text: 13 }), 'self-start')}
                href={googleMapsDirections(point)}
                target="_blank"
                rel="noopener noreferrer"
                title={en.training.center.googleMapsHelp}
                onClick={visitAsked}
              >
                <Icon name="external" />
                {en.training.center.googleMaps}
              </a>
            </>
          ) : (
            point && (
              <a
                className={directions}
                href={googleMapsDirections(point)}
                target="_blank"
                rel="noopener noreferrer"
                title={en.training.center.googleMapsHelp}
                onClick={visitAsked}
              >
                <Icon name="directions" />
                {copy.directions}
              </a>
            )
          )}

          {askVisit && (
            <VisitFeedback center={center} qualificationCode={code ?? undefined} routed />
          )}

          {readiness && openPathway && (
            <Button
              onPress={() => openPathway(readiness.code)}
              className={cx(
                'group flex w-full cursor-pointer items-center gap-3 rounded-12 border border-transparent bg-good-bg p-3 text-left data-focus-visible:outline-3 data-focus-visible:outline-focus',
                lift,
                'data-hovered:border-good-fill/40 data-hovered:shadow-[0_6px_14px_-6px_rgb(var(--track-shadow-rgb)/0.3)]',
              )}
            >
              <span className="grid size-9 flex-none place-items-center rounded-full bg-good-fill text-white">
                <Icon name="checklist" size="1.1rem" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-14 font-bold text-navy">{copy.readiness}</span>
                <span className="block text-12 wrap-anywhere text-muted">
                  {copy.readinessFor(readiness.name)}
                </span>
              </span>
              <Icon
                name="arrowRight"
                className="flex-none text-good-ink transition-transform duration-200 group-data-hovered:translate-x-0.5"
              />
            </Button>
          )}
        </div>
      </div>

      {contacts.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-12 font-bold tracking-[0.04em] text-muted uppercase">
            {copy.contact}
          </h3>
          <div
            className={cx(
              'flex flex-col divide-y divide-rule overflow-hidden rounded-14 border border-border bg-surface',
              floating,
            )}
          >
            {contacts.map((contact) => (
              <a
                key={contact.key}
                href={contact.href}
                {...(contact.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="group flex items-center gap-3 px-3 py-2.5 no-underline transition-colors duration-200 hover:bg-row-hover focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-focus"
              >
                <span className="grid size-9 flex-none place-items-center rounded-full bg-tint text-blue transition-colors duration-200 group-hover:bg-fill group-hover:text-white">
                  <Icon name={contact.icon} size="1.05rem" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-12 text-muted">{contact.label}</span>
                  <span className="block text-14 font-semibold wrap-anywhere text-navy">
                    {contact.value}
                  </span>
                </span>
                <Icon
                  name={contact.external ? 'external' : 'arrowRight'}
                  className="flex-none text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blue"
                />
              </a>
            ))}
          </div>
        </section>
      )}

      {!routed && center.distanceKm !== null && (
        <InfoPopover
          showLabel
          label={en.explore.info.times}
          className="self-start"
          paragraphs={[en.explore.notes.times]}
        />
      )}
    </article>
  )
}
