import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { Navigate, useLocation } from 'react-router'
import { AppLayout, HomeLayout, Root, WebviewLayout } from './components/Layout.tsx'
import { RootError, RouteError } from './components/RouteError.tsx'
import { useCopy } from './i18n/copy.ts'
import type { PageKey, RouteHandle } from './lib/navigation.ts'
import { paths } from './paths.ts'

// Every address in the app (the plan's "Pages and addresses"). Each page is its own chunk, downloaded the first
// time it's opened; its handle names its copy in en.pages, which gives the document title.

type PageModule = { default: ComponentType }

function PageFallback() {
  const copy = useCopy().unavailable
  return (
    <p role="status" className="px-4 py-6 text-16 text-muted">
      {copy.loading}
    </p>
  )
}

function page(key: PageKey, load: () => Promise<PageModule>) {
  return {
    handle: { page: key } satisfies RouteHandle,
    HydrateFallback: PageFallback,
    lazy: async () => ({ Component: (await load()).default }),
  }
}

const finder = () => import('./features/finder/FinderPage.tsx')

/** The public previous-version finder is retired; old qualification/filter links continue in Career Map. */
function LegacyTrainingRedirect() {
  const { search, hash, state } = useLocation()
  return <Navigate to={{ pathname: paths.explore, search, hash }} state={state} replace />
}

// A design check, at /dev/tokens, left out of production builds.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/tokens',
        HydrateFallback: PageFallback,
        lazy: async () => ({
          Component: (await import('./features/dev/TokensPage.tsx')).default,
        }),
      },
    ]
  : []

export const routes: RouteObject[] = [
  {
    Component: Root,
    // A layout that fails takes the whole page with it.
    ErrorBoundary: RootError,
    children: [
      {
        Component: HomeLayout,
        children: [
          {
            ErrorBoundary: RouteError,
            children: [
              {
                index: true,
                ...page('home', () => import('./features/home/HomePage.tsx')),
              },
            ],
          },
        ],
      },
      {
        Component: WebviewLayout,
        ErrorBoundary: RouteError,
        children: [
          {
            path: paths.tspWebview,
            ...page('tspWebview', () => import('./features/tsp/TspWebviewPage.tsx')),
          },
          {
            path: paths.tspMatches,
            ...page('finderMatches', () => import('./features/tsp/TspJourneyPage.tsx')),
          },
          {
            path: paths.tspReadiness,
            ...page('finderReadiness', () => import('./features/tsp/TspJourneyPage.tsx')),
          },
          {
            path: paths.tspRecommendation,
            ...page('finderPathway', () => import('./features/tsp/TspJourneyPage.tsx')),
          },
          {
            path: paths.tspQualifications,
            ...page('qualifications', () => import('./features/library/LibraryPage.tsx')),
          },
          {
            path: paths.tspQualification,
            ...page(
              'qualificationDetail',
              () => import('./features/library/QualificationPage.tsx'),
            ),
          },
          {
            path: paths.tspTraining,
            ...page('training', () => import('./features/training/TrainingPage.tsx')),
          },
          {
            path: paths.tspSkills,
            ...page('skills', () => import('./features/skills/SkillsPage.tsx')),
          },
        ],
      },
      {
        Component: AppLayout,
        children: [
          {
            // A page that fails to download or show is replaced by the error state, with the sidebar still there.
            ErrorBoundary: RouteError,
            children: [
              {
                path: paths.finder,
                children: [
                  { index: true, ...page('finderGoal', finder) },
                  {
                    path: paths.finderMatches,
                    ...page('finderMatches', finder),
                  },
                  {
                    path: paths.finderReadiness,
                    ...page('finderReadiness', finder),
                  },
                  {
                    path: paths.finderPathway,
                    ...page('finderPathway', finder),
                  },
                ],
              },
              {
                path: paths.qualifications,
                ...page('qualifications', () => import('./features/library/LibraryPage.tsx')),
              },
              {
                path: paths.qualification,
                ...page(
                  'qualificationDetail',
                  () => import('./features/library/QualificationPage.tsx'),
                ),
              },
              {
                path: paths.training,
                Component: LegacyTrainingRedirect,
              },
              {
                path: paths.explore,
                ...page('explore', () => import('./features/explore/ExplorePage.tsx')),
              },
              {
                path: paths.progress,
                ...page('progress', () => import('./features/progress/ProgressPage.tsx')),
              },
              {
                path: paths.skills,
                ...page('skills', () => import('./features/skills/SkillsPage.tsx')),
              },
              {
                path: paths.reports,
                ...page('reports', () => import('./features/reports/ReportsPage.tsx')),
              },
              {
                // Learner feedback lives in the Admin dashboard now; the old address opens it there.
                path: paths.suggestionReports,
                element: <Navigate to={`${paths.admin}?section=learner-feedback`} replace />,
              },
              {
                path: paths.admin,
                ...page('admin', () => import('./features/admin/AdminPage.tsx')),
              },
              {
                path: paths.profile,
                ...page('profile', () => import('./features/account/ProfilePage.tsx')),
              },
              {
                path: paths.signIn,
                ...page('signIn', () => import('./features/account/SignInPage.tsx')),
              },
              {
                path: paths.jobPosting,
                ...page('jobPosting', () => import('./features/jobs/JobPostingPage.tsx')),
              },
              {
                path: paths.privacy,
                ...page('privacy', () => import('./features/privacy/PrivacyPage.tsx')),
              },
              {
                path: '*',
                ...page('notFound', () => import('./features/not-found/NotFoundPage.tsx')),
              },
            ],
          },
        ],
      },
      ...devRoutes,
    ],
  },
]

/** The router's basename: the app's base without its trailing slash ("/" unless the build sets another). */
export function basename(base: string = import.meta.env.BASE_URL): string {
  return base.replace(/\/+$/, '') || '/'
}
