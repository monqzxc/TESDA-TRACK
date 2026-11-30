import { useRef } from 'react'
import { Button } from 'react-aria-components'
import { learnerAccounts } from '../../auth/accounts.ts'
import { loadSignInDialog, useAuth } from '../../auth/useAuth.ts'
import { useCopy } from '../../i18n/copy.ts'
import { cx } from '../../lib/style.ts'
import { prefetch } from '../../lib/prefetch.ts'
import { AccountControl, MapTip } from './AccountMenu.tsx'
import { AccountGlyph } from './AccountGlyph.tsx'
import { Icon } from '../../components/Icon.tsx'
import { accountButton } from './styles.ts'

// Over the map: the size of its Locate and Zoom buttons, in their column, with the search card's shadow. In the
// phone's search bar: the size of the burger, and no shadow of its own (the bar has one).
const placed = {
  map: 'size-10.5 shadow-[0_8px_28px_-6px_rgb(var(--track-shadow-rgb)/0.22)]',
  bar: 'size-11',
}

/**
 * A guest over the map (from a tablet up): a small pill that says what it does, "Sign in with TSP", instead of a
 * round icon with only a tip. The map's height, 13px text (as the map's tips). data-map-signin lets the page keep the
 * chips and the status line clear of it (ExplorePage's --map-account-room).
 */
const signInPill =
  'flex h-10.5 flex-none cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-surface px-3.5 text-13 leading-none font-semibold whitespace-nowrap text-navy shadow-[0_8px_28px_-6px_rgb(var(--track-shadow-rgb)/0.22)] data-hovered:bg-soft data-pressed:bg-chip data-focus-visible:outline-3 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus'

/**
 * The Career Map's account control, where other pages have the top bar's: the learner's round icon, opening the
 * same account menu (Profile, Sign out), or for a guest a round Sign in icon that starts the same sign-in as the top
 * bar's (Sign in with TSP where that is offered, AccountControl's own Sign in otherwise).
 */
export function MapAccount({
  placement,
  className,
}: {
  placement: 'map' | 'bar'
  className?: string
}) {
  const en = useCopy()
  const { learner, openSignIn } = useAuth()
  const wrapper = useRef<HTMLDivElement>(null)
  // As the top bar decides (AppLayout): signed out and guest-only, Sign in with TSP.
  const offersTsp = !learner && !learnerAccounts()

  const startTsp = () =>
    openSignIn({
      tsp: true,
      // Signed in, the learner's icon has taken this button's place: focus goes to it.
      returnFocus: () => wrapper.current?.querySelector<HTMLElement>('button') ?? null,
    })

  return (
    <div ref={wrapper} className={cx('flex', className)}>
      {offersTsp && placement === 'map' ? (
        <Button
          data-map-signin=""
          className={signInPill}
          onHoverStart={() => prefetch(loadSignInDialog)}
          onFocus={() => prefetch(loadSignInDialog)}
          onPress={startTsp}
        >
          <Icon name="person" size={16} className="shrink-0 text-blue" />
          {en.account.tsp.signIn}
        </Button>
      ) : offersTsp ? (
        <MapTip label={en.account.tsp.signIn}>
          <Button
            aria-label={en.account.tsp.signIn}
            className={cx(accountButton.map, placed[placement])}
            onHoverStart={() => prefetch(loadSignInDialog)}
            onFocus={() => prefetch(loadSignInDialog)}
            onPress={startTsp}
          >
            <AccountGlyph variant="map" />
          </Button>
        </MapTip>
      ) : (
        <AccountControl
          variant="map"
          buttonClassName={placed[placement]}
          labels={{ menu: en.account.menu.topLabel, signIn: en.account.signIn }}
        />
      )}
    </div>
  )
}
