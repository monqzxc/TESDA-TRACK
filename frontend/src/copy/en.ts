// Canonical interface copy. Components use i18n/copy.ts; missing translations fall back to this catalog.
import { helpCopy } from './help.ts'

/** A figure in a line of copy, grouped as the page shows figures: 4,981. */
const figure = (n: number) => n.toLocaleString('en-US')

/** The line under Find my pathway's headline, on each of its steps. */
const FINDER_LEAD =
  'Discover in-demand skills, find the right TESDA programs, and get closer to the career you want.'

/** Names in a sentence: "a", "a and b", "a, b and c". */
const list = (items: readonly string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
    : (items[0] ?? '')

export const en = {
  suggestionFeedback: {
    question: 'Was this helpful?',
    yes: 'Yes',
    no: 'No',
    report: 'Report a wrong suggestion',
    reason: 'Reason',
    chooseReason: 'Choose a reason',
    reasons: {
      wrong_qualification: 'Wrong qualification',
      wrong_center: 'Wrong center',
      outdated_information: 'Outdated or incorrect information',
      not_relevant: 'Not relevant to what I need',
      other: 'Other',
    },
    share: 'Include my goal text with this report',
    shareHint:
      'Only TESDA Track administrators will see it. Leave this unchecked if your goal contains personal information.',
    submit: 'Send report',
    cancel: 'Cancel',
    rated: 'Thanks for your feedback.',
    reported: 'Report sent for review.',
    unavailable:
      'This version of the app can’t accept feedback. Open an updated version and try again.',
    note: 'This is a suggestion. Confirm with the center or your TESDA office.',
  },
  /** The last step of a search, under a center's route: satisfaction, whether they'll go, and a comment. */
  visitFeedback: {
    heading: 'How did we do?',
    rating: 'Did this help you find a center?',
    ratings: ['Not at all', 'A little', 'Okay', 'Helpful', 'Very helpful'],
    decision: 'Will you go to this center?',
    decisions: { yes: 'Yes, I will go', maybe: 'Maybe', no: 'No' },
    reason: 'What is stopping you?',
    reasons: {
      too_far: 'Too far',
      cost: 'Too expensive',
      schedule: 'Schedule doesn’t fit',
      not_what_i_need: 'Not what I’m looking for',
      other: 'Something else',
    },
    comment: 'Anything you want to tell us? (optional)',
    commentHint: 'Please don’t include your name, phone number or address.',
    send: 'Send feedback',
    saved: 'Answer saved.',
    thanks: 'Thank you! Your feedback was recorded.',
  },
  help: helpCopy,
  app: {
    name: 'TESDA-TRACK',
  },
  brand: {
    // The wordmark is drawn as "TESDA" and a lighter "TRACK"; screen readers get the name instead.
    wordmark: ['TESDA', 'TRACK'],
    name: 'TESDA Track',
    tagline: 'Your skills. Your next chapter.',
    homeLink: 'TESDA Track home',
  },
  skipToContent: 'Skip to content',
  footer: {
    copyright: '© 2026 TESDA-TRACK. All rights reserved.',
  },
  nav: {
    // The accessible name of the page links.
    label: 'Main',
    home: 'Home',
    explore: 'Career Map',
    finder: 'Find my pathway',
    qualifications: 'Qualifications Library',
    training: 'Training & Assessment',
    progress: 'My Progress',
    skills: 'Skills Explorer',
    reports: 'Reports',
    admin: 'Admin',
    signIn: 'Sign in',
    menu: 'Menu',
    closeMenu: 'Close menu',
    // The name beside the burger, which returns Home.
    title: 'TESDA TRACK',
    account: 'Account',
  },
  // The landing page's own top bar, on Home.
  landing: {
    sections: 'Sections',
    how: 'How it works',
    near: 'Near you',
    catalog: 'Qualifications',
    progress: 'My progress',
    signIn: 'Sign in',
    findMyPath: 'Get started',
  },
  // The location-first landing page (2026 redesign, features/home/landing). Short labels, one line per fact; the
  // details sit behind each "i".
  landingPage: {
    pauseAnimations: 'Pause animations',
    resumeAnimations: 'Resume animations',
    sections: 'Sections',
    nav: { about: 'About', how: 'How it works', benefits: 'What’s in it for you' },
    getStarted: 'Get started',
    startMenu: 'Ways to start',
    tsp: {
      title: 'Sign in with TSP',
      note: 'Use your TSP account so your goal and matches are saved.',
    },
    guest: {
      title: 'Continue as guest',
      note: 'No account needed. Nothing is saved after you close the tab.',
    },
    openMap: 'Open the Career Map',
    more: (topic: string) => `More about ${topic}`,
    hero: {
      kicker: 'TESDA training, assessment and jobs',
      guestNote: 'No sign-in needed. Try it as a guest.',
      previewTitle: 'Best path for you',
      previewQuery: 'Marunong ako magluto',
      previewRows: [
        { title: 'Cookery NC II', detail: 'Matched your words: magluto', tag: 'Strong match' },
        {
          title: 'Commercial Cooking NC II',
          detail: 'Matched your words: luto',
          tag: 'Good match',
        },
        { title: 'Makati City', detail: 'Kitchen and food service', tag: 'High demand' },
      ],
      editingHint: 'Find your pathway to see matches for your goal.',
      title: ['Find where your skills', 'can take you.'],
      lead: 'Type what you want to do, in English, Filipino or Taglish. TESDA Track suggests the TESDA qualifications that fit, explains why each one fits, and shows the training and assessment centers that offer them.',
      label: 'What can you do?',
      placeholder: 'e.g. “marunong ako magluto”',
      submit: 'Find my pathway',
      empty: 'Type what you can do first.',
      privacy: 'Your search and rough location are used only to show nearby results.',
      privacyLink: 'Privacy notice',
    },
    preview: {
      label: 'Example of the Career Map, with sample centers',
      sample: 'Sample',
      you: 'You',
      qualification: 'Cookery NC II',
      center: 'Sample Skills Training Center',
      distance: '2.4 km · 8 min',
      bestFit: 'Best fit',
      fitCount: '3 of 3',
      checks: ['Offers Cookery NC II', 'Within your range', 'Next batch open'],
      info: 'A center is the best fit when it meets all three: it offers your qualification, it is within the distance you chose, and it has a batch coming up.',
    },
    about: {
      action: 'See how it works',
      kicker: 'About TESDA Track',
      title: 'Describe what you can do. We’ll map your next step.',
      lead: 'TESDA Track is a map-based guide to TESDA qualifications. You don’t need to know the official qualification name or NC level. Describe what you want to do, and TESDA Track matches it to qualifications, then shows you where to train and where to get assessed.',
      items: [
        {
          title: 'Training Centers',
          line: 'Find TESDA training centers near you that offer the qualification you picked.',
          action: 'Find training near you',
          info: 'Providers registered with TESDA to train for the qualification you matched.',
        },
        {
          title: 'Assessment Centers',
          line: 'Already have the skill? Find an accredited assessment center and get your National Certificate (NC).',
          action: 'Find assessment centers',
          info: 'Accredited centers where you take the assessment for a National Certificate.',
        },
        {
          title: 'Skills Explorer',
          line: 'Type skills or roles you’re interested in and see related occupations and qualifications, then find centers for one.',
          action: 'See jobs in demand',
          info: 'Recorded job postings by region. A rough signal from dated records, not live openings.',
        },
      ],
    },
    howItWorks: {
      kicker: 'How it works',
      title: 'From “I want to cook” to the right TESDA qualification, in four steps.',
      lead: 'No qualification names or NC codes to memorize. Start with what you want to do, in your own words, and TESDA Track takes it from there.',
      step: (number: number) => `Step ${number}`,
      example: 'Illustrative example',
      signedIn: 'Signed in with TSP',
      sampleIdentity: 'Juan Dela Cruz · TSP 1234-5678-90',
      sampleQuery: 'Marunong ako maghugas',
      foundSkills: 'Skills we found in your search',
      skills: ['Dishwashing', 'Laundry', 'Cleaning'],
      matches: [
        {
          name: 'Housekeeping NC II',
          detail: 'QC Skills Training Center',
          strength: 'Strong match',
        },
        {
          name: 'Food and Beverage Services NC II',
          detail: 'Dishwashing, table service',
          strength: 'Good match',
        },
        {
          name: 'Commercial Cooking NC II',
          detail: 'Kitchen and food prep',
          strength: 'Good match',
        },
      ],
      mapLabel: 'Illustration of training center pins on the Career Map',
      steps: [
        {
          title: 'Describe your goal',
          line: 'Type what you want to do in your own words, in English, Filipino or Taglish, or tap an example like “Become a welder”.',
        },
        {
          title: 'Answer a few questions',
          line: 'Optional questions about your experience and current certificate. You can skip them.',
        },
        {
          title: 'See matching qualifications',
          line: 'TESDA qualifications ranked by fit, each with a plain reason. Check your readiness: train first, or go for assessment.',
        },
        {
          title: 'Find centers near you',
          line: 'See training and assessment centers on a map or list. Filter by type, region, province or distance, then call, email or get directions.',
        },
      ],
    },
    perks: {
      kicker: 'What’s in it for you',
      title: 'Your goal, your qualification, your next step.',
      lead: 'Whether you want training or a National Certificate, TESDA Track puts the qualification and the centers that offer it in one place.',
      items: [
        {
          title: 'Try it as a guest',
          line: 'No account needed to start. Sign in with TSP if you want your goal and matches saved.',
        },
        {
          title: 'Speaks your language',
          line: 'Type your goal in English, Filipino or Taglish. Each match comes with a reason you can read.',
        },
        {
          title: 'No qualification name needed',
          line: 'Say what you want to do, like “gusto kong maging kusinero,” and get the TESDA qualifications that fit, each with a reason.',
        },
        {
          title: 'Centers near you',
          line: 'See the nearest training and assessment centers on one map, with an approximate distance to each.',
        },
        {
          title: 'Know if you’re ready',
          line: 'Rate your own skills for a qualification and get a suggested next step: train first, or go for assessment.',
        },
        {
          title: 'All 319 qualifications',
          line: 'Browse the Qualifications Library, open a qualification to see its skills and possible jobs, and start from there.',
        },
      ],
    },
    closing: {
      title: 'Ready to find your next step?',
      lead: 'Start as a guest, or sign in with TSP to save your progress.',
    },
    footer: {
      nav: 'Page links',
      backToTop: 'Back to top',
      note: 'A TESDA pilot. Matches are suggestions: confirm with the center.',
    },
  },
  // Home, the landing page (classic/landing.html). Names from TESDA's data (qualifications, jobs, units of
  // competency, regions) and the figures it shows are in features/home/data.ts; the lines that quote a figure take it
  // from there.
  home: {
    hero: {
      // The h1: the first two parts share its first line on wide screens, and break between them on narrow ones.
      // It reads as en.pages.home.heading.
      title: ['Every career', 'has a track.', 'Find yours.'],
      lead: 'Tell us what you want to do, in your own words. TESDA Track matches you to a TESDA qualification, checks how ready you are, and finds training and assessment near you.',
      findMyPath: 'Get started',
      browse: (qualifications: number) => `Browse ${figure(qualifications)} qualifications`,
      notes: (regions: number) => [
        'No account needed to start',
        'Taglish welcome',
        `Search all ${figure(regions)} regions`,
      ],
    },
    // The hero's example: a goal types itself, then its top match appears.
    console: {
      label: 'Example: a goal matched to a qualification',
      goal: 'Your goal',
      example: 'Example',
      topMatch: 'Best match',
      goalMatch: 'Goal match',
      steps: ['Goal', 'Match', 'Readiness', 'Pathway'],
      // Typed in turn, each with its match in data.ts (CONSOLE_MATCHES).
      examples: [
        { goal: 'Gusto kong maging welder.', language: 'Written in Taglish' },
        { goal: 'Marunong akong mag-ayos ng computer.', language: 'Written in Filipino' },
        {
          goal: 'I want to take care of elderly people abroad.',
          language: 'No trade named, matched by meaning',
        },
        { goal: 'I want to become a chef.', language: 'Written in English' },
      ],
    },
    how: {
      heading: 'Four stops between a goal and a certificate.',
      lead: 'Find my path takes you along one route, at your own pace. Each stop uses what you told us at the one before, so the plan at the end is yours.',
      goal: {
        heading: 'Start with what you want to do.',
        // Plain text, with each { quote } shown as a quotation.
        body: [
          'Write it the way you would say it. ',
          { quote: 'Gusto kong maging kusinero' },
          ' works as well as ',
          { quote: 'I want to become a chef' },
          ', and so does a goal that names no trade at all, like ',
          { quote: 'I want to take care of elderly people abroad' },
          '.',
        ],
        card: 'Goals learners start with',
        // Tags the goals written in Filipino.
        filipino: 'Filipino',
        goals: [
          { text: 'Become a welder' },
          { text: 'Work in a hotel' },
          { text: 'Marunong akong mag-ayos ng computer', filipino: true },
          { text: 'I want to be a barista' },
          { text: 'Improve my digital skills' },
          { text: 'Work on construction projects' },
          { text: 'I want to learn caregiving' },
          { text: 'Gusto kong maging kusinero', filipino: true },
        ],
      },
      match: {
        heading: 'See which qualifications fit, and why.',
        body: 'Matches weigh the meaning of your goal and the words you used, so a goal finds its trade even when it shares no words with the catalog. When a goal has no TESDA equivalent, such as astronaut or lawyer, TESDA Track says so instead of guessing.',
        card: '“I want to work in a hotel”',
        example: 'Example',
        note: 'Match scores are guidance, not a guarantee.',
      },
      readiness: {
        heading: 'Rate yourself on each unit of competency.',
        body: 'Every qualification is built from units of competency in TESDA’s Training Regulations. Mark the ones you can already do, and see your strengths and skill gaps before you spend on training. Try it here.',
        card: 'Barista NC II · core units',
        tryIt: 'Try it',
        answers: { yes: 'Confident', some: 'Some experience', new: 'New to me' },
        levels: { high: 'High readiness', moderate: 'Moderate readiness', low: 'Low readiness' },
        // Under the meter, at 0, 50, 80 and 100.
        scale: ['0', '50 moderate', '80 high', '100'],
      },
      pathway: {
        heading: 'Get the route that fits where you are.',
        body: 'Your readiness picks the route. Experienced workers can go straight to assessment, and new learners start with training. Change your answers above and watch the route change.',
        card: 'Your recommended route',
        routes: {
          high: {
            title: 'Apply for the NC assessment',
            band: '80% and up',
            text: 'Book a schedule at an accredited assessment center.',
          },
          moderate: {
            title: 'Take focused training, then the NC assessment',
            band: '50–79%',
            text: 'Train only on the units you marked as gaps.',
          },
          low: {
            title: 'Take training first',
            band: 'Below 50%',
            text: 'Enroll in a TESDA-registered program near you.',
          },
        },
      },
    },
    near: {
      heading: 'Training and assessment near you.',
      lead: 'Pick your region, and TESDA Track lists training programs and upcoming assessment schedules, nearest first. Then apply for a slot.',
      mapLabel:
        'Illustrated Metro Manila map with location pins in Quezon City, Manila, Makati, Pasig and Taguig, connected by nearby routes. You are marked by the gold pin in Makati.',
      mapCaption: 'An illustrative map of Metro Manila.',
      weightsHeading: 'How training programs are ranked',
      // Each part of a program's score, with its weight in features/home/NearYou.tsx.
      weights: [
        { title: 'Fit with your goal.', text: 'How close the program is to what you asked for.' },
        { title: 'Distance.', text: 'How far the provider is from your region.' },
        {
          title: 'Assessment nearby.',
          text: 'Whether you can get certified close to where you train.',
        },
        { title: 'Start date.', text: 'Sooner classes rank higher.' },
        { title: 'Your preferences.', text: 'Anything else you told us.' },
      ],
      // Under the weights.
      extras:
        'Each program also shows directions and travel time, flight estimates across islands, and its open assessment schedules.',
      cta: 'Find training near you',
    },
    catalog: {
      heading: (qualifications: number) => `${figure(qualifications)} qualifications`,
      // After the big figure.
      lead: 'qualifications, each built from a current TESDA Training Regulation.',
      // After each of the figures in data.ts (CATALOG.facts).
      facts: [
        'sectors, from construction to maritime',
        'jobs the qualifications lead to',
        'units of competency to rate yourself on',
      ],
      levels: 'Qualifications by NC level',
      levelsNote: 'Four more qualifications carry no NC level.',
      cta: 'Open the qualifications library',
      drifting: 'Some of the qualifications in the library',
    },
    progress: {
      planTitle: 'Train, then get assessed',
      plan: [
        {
          title: 'Enroll in a training program',
          text: 'Choose a TESDA-registered program near you or online.',
        },
        {
          title: 'Complete the readiness check',
          text: 'Rate yourself on each competency to find any remaining gaps.',
        },
        {
          title: 'Apply for the competency assessment',
          text: 'Book a schedule at an accredited assessment center.',
        },
        {
          title: 'Receive your National Certificate',
          text: 'Candidates assessed as competent are issued an NC.',
        },
      ],
      heading: 'Save your path. Tick off each step.',
      lead: 'Create an account when you want to keep your place. Your plan waits for you on any device.',
      keeps: [
        {
          title: 'Goals, matches and readiness checks',
          text: 'Come back to a recommendation without starting over.',
        },
        {
          title: 'Applications and certificates',
          text: 'Follow an assessment application, and keep the certificate when you pass.',
        },
        {
          title: 'Your data stays yours',
          text: 'Download everything we keep about you, or delete your account and every record with it.',
        },
      ],
      cta: 'Go to My progress',
    },
    // The goal box at the end of the page, which opens the Career Map with the goal in its search box.
    closing: {
      heading: 'What would you like to achieve?',
      lead: 'Tell us about a career, a skill, or an experience you’d like to turn into a qualification.',
      label: 'Your goal',
      placeholder: 'I’ve worked as a welder for 5 years but I don’t have an NC.',
      submit: 'Get started',
      note: 'Your goal is searched in the Career Map, where you can change it and search again.',
      // As the finder's goal box says it.
      empty: 'Describe your career goal or skills to get started.',
      // Under the box, as Streamlit's text area counts: "12/500", read as "12 of 500 characters".
      count: (used: number, max: number) => `${used}/${max}`,
      countLabel: (used: number, max: number) => `${used} of ${max} characters`,
    },
    footer:
      'TESDA Track is a pilot. Matches are guidance, and readiness checks are self-reported: they don’t replace an official TESDA competency assessment.',
  },
  // Each page's document title, heading, and the line under its heading where its banner shows one. Titles are
  // fixed strings: they never include anything a learner typed (see lib/navigation.ts).
  pages: {
    home: {
      title: 'TESDA-TRACK · Your next step',
      heading: 'Find where your skills can take you.',
    },
    tspWebview: {
      title: 'Find a TESDA pathway · TESDA-TRACK',
      heading: 'Find your TESDA pathway',
    },
    finderGoal: {
      title: 'Your goal · Find my pathway · TESDA-TRACK',
      heading: 'Find my pathway',
      lead: FINDER_LEAD,
    },
    finderMatches: {
      title: 'Your match · Find my pathway · TESDA-TRACK',
      heading: 'Find my pathway',
      lead: FINDER_LEAD,
    },
    finderReadiness: {
      title: 'Readiness check · Find my pathway · TESDA-TRACK',
      heading: 'Find my pathway',
      lead: FINDER_LEAD,
    },
    finderPathway: {
      title: 'Your pathway · Find my pathway · TESDA-TRACK',
      heading: 'Find my pathway',
      lead: FINDER_LEAD,
    },
    qualificationDetail: {
      title: 'Qualification · Qualifications Library · TESDA-TRACK',
      heading: 'Qualification',
    },
    qualifications: {
      title: 'Qualifications Library · TESDA-TRACK',
      heading: 'Qualifications Library',
      lead: 'Browse all qualifications and the competencies each one covers.',
    },
    training: {
      title: 'Training & Assessment · TESDA-TRACK',
      heading: 'Training & Assessment',
    },
    explore: {
      title: 'Career Map · TESDA-TRACK',
      heading: 'Find training and assessment centers',
    },
    progress: {
      title: 'My Progress · TESDA-TRACK',
      heading: 'My Progress',
      lead: 'Save qualifications, follow pathways, and keep your learning journey organized.',
    },
    skills: {
      title: 'Skills Explorer · TESDA-TRACK',
      heading: 'Skills Explorer',
      lead: 'Explore occupations, related qualifications, and skills to develop using Skills Bridge’s live taxonomy.',
    },
    reports: {
      title: 'Reports · TESDA-TRACK',
      heading: 'Reports',
      lead: 'Explore pilot activity, qualification demand, and training opportunities. Counts and averages only.',
    },
    admin: {
      title: 'Admin · TESDA-TRACK',
      heading: 'Admin',
      lead: 'Manage learner access, MCP partners, recommendations, feedback, and pilot operations.',
    },
    suggestionReports: {
      title: 'Wrong-suggestion reports · TESDA-TRACK',
      heading: 'Wrong-suggestion reports',
      lead: 'Review learner reports about qualification and center suggestions.',
    },
    profile: {
      title: 'My Profile · TESDA-TRACK',
      heading: 'My Profile',
      lead: 'Your account, activity, goals, certificates and applications, together in one place.',
    },
    signIn: {
      title: 'Sign in · TESDA-TRACK',
      heading: 'Sign in',
      lead: 'Sign in to save your progress and pick up where you left off.',
    },
    privacy: {
      title: 'Privacy policy · TESDA-TRACK',
      heading: 'Privacy policy',
      lead: 'What TESDA Track collects, why, who sees it, and how you stay in control of it.',
    },
    jobPosting: {
      title: 'Job posting · TESDA-TRACK',
      heading: 'Job posting',
    },
    notFound: {
      title: 'Page not found · TESDA-TRACK',
      heading: 'Page not found',
      lead: 'The address may be mistyped, or the page may have moved.',
      home: 'Go to the home page',
    },
  },
  jobPosting: {
    breadcrumb: 'Breadcrumb',
    careerMap: 'Career Map',
    salary: 'Monthly salary',
    salaryUnstated: 'Not stated',
    type: 'Employment',
    education: 'Education',
    educationAny: 'Any level',
    posted: 'Posted',
    location: 'Location',
    apply: 'Apply on PhilJobNet',
    jobId: (id: string) => `PhilJobNet job ID ${id}`,
    recorded: (date: string) => `Recorded ${date}`,
    rangeLabel: 'Pay for this role',
    range: (min: string, max: string) => (min === max ? min : `${min} – ${max}`),
    rangeNote: (n: number, typical: string | null) =>
      typical
        ? `Typically ${typical} across ${n.toLocaleString()} postings`
        : `Across ${n.toLocaleString()} postings`,
    thisOne: 'This posting',
    prepare: 'Qualifications that prepare you',
    prepareLead: 'TESDA qualifications that certify the skills this job asks for.',
    noQualification: 'No TESDA qualification is linked to this job title yet.',
    findTraining: 'Find training',
    more: 'More openings for this role',
    moreLead: (n: number) =>
      n > 6 ? `Nearest first · ${n.toLocaleString()} in all` : 'Nearest first',
    noMore: 'This is the only posting recorded for this role.',
    loading: 'Loading the posting…',
    failed: 'The posting could not be loaded.',
    retry: 'Try again',
    notFound: {
      heading: 'Posting not found',
      body: 'It may have closed or been removed from the latest PhilJobNet snapshot.',
      back: 'Back to the Career Map',
    },
    note: 'Dated PhilJobNet record. Confirm the opening with the employer before applying.',
  },
  catalog: {
    loading: 'Loading qualifications…',
    // The catalog loaded, but it has no qualifications yet (classic/app.py main).
    empty: {
      heading: 'New possibilities are on the way',
      body: 'There are no qualifications in the catalog yet. Please check back later.',
      refresh: 'Refresh catalog',
    },
  },
  // Facts about a qualification from its catalog record (classic/app.py qualification_tags, qualification_blurb).
  qualification: {
    tags: {
      level: (numeral: string) => `NC ${numeral}`,
      competencies: (n: number) => `${figure(n)} ${n === 1 ? 'competency' : 'competencies'}`,
      careers: (n: number) => `${figure(n)} career ${n === 1 ? 'option' : 'options'}`,
      higher: (numeral: string) => `Pathway to NC ${numeral}`,
    },
    blurb: {
      jobs: (jobs: readonly string[]) => `Prepares you for jobs like ${list(jobs)}.`,
      covers: (competencies: number, core: number) =>
        `Covers ${figure(competencies)} ${competencies === 1 ? 'competency' : 'competencies'}` +
        (core
          ? `, including ${figure(core)} core technical ${core === 1 ? 'skill' : 'skills'}.`
          : '.'),
    },
    // Each group of competencies, as the readiness check and the library name them.
    category: (category: string) => `${category} skills`,
    categoryHelp: {
      Basic: 'Workplace skills every qualification shares, like teamwork and safety.',
      Common: 'Skills shared by the trades in this sector.',
      Core: 'The technical skills of this qualification.',
      other: 'What can you already do? Rate each competency.',
    } as Record<string, string>,
  },
  // Qualifications Library (classic/app.py show_library).
  library: {
    collection: {
      add: 'Add to My Progress',
      adding: 'Adding…',
      added: 'Added to My Progress',
      view: 'View My Progress',
      showAll: 'Show all qualifications',
      showPages: 'Show 12 per page',
      saved: 'Qualification added to My Progress.',
    },
    filters: 'Filter qualifications',
    search: 'Search qualifications',
    searchPlaceholder: 'Try welding, cookery, or computers',
    clearSearch: 'Clear search',
    sector: 'Sector',
    allSectors: 'All sectors',
    level: 'Level',
    allLevels: 'All levels',
    // "12 of 319 qualifications · Showing 1–12"
    count: (found: number, total: number) => `${figure(found)} of ${figure(total)} qualifications`,
    showing: (first: number, last: number) => `Showing ${figure(first)}–${figure(last)}`,
    // Above the results when Find my pathway sent its matches here (?codes=).
    comparing: (n: number) =>
      `Showing the ${figure(n)} ${n === 1 ? 'qualification' : 'qualifications'} that matched your goal.`,
    clear: 'Clear filters',
    empty: {
      heading: 'No qualifications found',
      body: 'Try a different career or keyword, or clear your filters to explore all qualifications.',
    },
    careers: 'Possible careers',
    noCareers: 'Not listed yet',
    competencies: (n: number) => `View ${figure(n)} ${n === 1 ? 'competency' : 'competencies'}`,
    explore: 'Explore this pathway',
    // The goal "Explore this pathway" puts in Find my pathway's goal box, for the learner to review.
    exploreGoal: (name: string) => `I want to pursue ${name}.`,
    seeCompetencies: 'See competencies',
    alsoAvailable: (numeral: string) => `NC ${numeral} also available`,
    // A qualification's own page, at /qualifications/:code.
    detail: {
      breadcrumb: 'Breadcrumb',
      findTraining: 'Find training centers',
      findAssessment: 'Find assessment centers',
      exploreJobs: 'Explore jobs',
      possibleJobs: 'Possible jobs',
      breakdown: (parts: readonly string[]) => `(${parts.join(', ')})`,
      part: (n: number, category: string) => `${figure(n)} ${category.toLowerCase()}`,
      onThisPage: 'On this page',
      group: (category: string, n: number) => `${category} competencies (${figure(n)})`,
      groupLink: (category: string, n: number) => `${category} competencies · ${figure(n)}`,
      groupHelp: {
        Basic: 'General workplace skills included in qualifications at this level.',
        Common: 'Skills shared by qualifications in the same sector.',
        Core: 'Skills specific to this qualification.',
      } as Record<string, string>,
      notFound: {
        heading: 'Qualification not found',
        body: 'It may have been renamed or removed from the catalog. Browse the library to find it.',
      },
    },
  },
  // Find my pathway (classic/app.py show_finder and its steps).
  finder: {
    unified: {
      eyebrow: 'YOUR NEXT CHAPTER',
      heading: 'Where would you like to go?',
      lead: 'Start with a career you want, something you can do, or a skill you’d like to learn. We’ll help you find a TESDA pathway.',
      label: 'Your career interests or skills',
      placeholder: 'For example: I want to become an electrician, Welding, or Cooking and baking',
      help: 'Use your own words. Separate multiple skills with commas.',
      empty: 'Enter a career goal, occupation, or skill to continue.',
      ideas: 'Try a starting point',
      examples: [
        'I want to become an electrician.',
        'Welder',
        'Welding, blueprint reading',
        'I enjoy caring for older people.',
      ],
      submit: 'Find my pathways',
      last: 'Your previous search',
      summary: 'Your interests and skills',
      change: 'Edit your input',
      saved: 'Your goal is saved to your account.',
      selected: 'Your selected qualification',
      setCareerGoal: 'Set as My Goal',
      careerGoalSelected: 'Goal Selected',
      careerGoalLabel: 'Your career goal',
      careerGoalHelp:
        'Saved for this journey in this tab. Selecting a goal keeps your matching and readiness results.',
      careerGoalEmpty:
        'Choose an occupation as your career goal. You can change it at any time during this journey.',
      noCatalogJobs: 'No occupations are listed for this qualification in the catalog yet.',
      noDemandJobs:
        'No approved forecast occupation matches this request for this qualification yet.',
      demandLoading: 'Checking labor-market information…',
      qualificationLead:
        'Your readiness result applies to the selected qualification. Explore an alternative to check its own competencies.',
      selectedBadge: 'Selected qualification',
      alternativeBadge: 'Recommended alternative',
      associatedBadge: 'Also associated with this occupation',
      associatedHelp:
        'Readiness results apply to the selected qualification. Other catalog associations are additional options, not necessarily scored recommendations.',
      jobsLead: 'Explore jobs linked to your selected qualification.',
    },
    banner: {
      eyebrow: 'Your journey, simplified',
      title: 'A little direction.',
      accent: 'A world of possibilities.',
      tiles: [
        {
          title: 'Tell us your goal',
          text: 'Share what you want to do, or what you already know.',
        },
        {
          title: 'Explore your pathway',
          text: 'Discover qualifications and suggested next steps.',
        },
        {
          title: 'Build your confidence',
          text: 'Check your readiness and find skills to develop.',
        },
      ],
    },
    steps: {
      label: 'Steps',
      // Each step's name, and the hint under it on its tab.
      names: ['Your goal', 'Your match', 'Readiness check', 'Your pathway'],
      hints: ['Start here', 'See recommendations', 'Find skill gaps', 'Plan your learning'],
      // Read after a finished step's name.
      done: 'done',
      count: (step: number, steps: number) => `Step ${step} of ${steps}`,
      back: 'Back',
      next: (step: string) => `Next: ${step}`,
    },
    goal: {
      heading: 'What would you like to achieve?',
      lead: 'Tell us about a career, a skill, or an experience you’d like to turn into a qualification.',
      examplesLabel: 'Need an idea? Start with an example',
      // Each button puts its goal in the box, without sending it (US-01).
      examples: [
        { label: 'Become a welder', goal: 'I want to be a welder.' },
        {
          label: 'Work in a hotel',
          goal: 'I want to work in a hotel but I don’t know which qualification is suitable for me.',
        },
        {
          label: 'Improve my digital skills',
          goal: 'I want to improve my digital skills and work with computers.',
        },
        {
          label: 'Work on construction projects',
          goal: 'I want to work on construction projects.',
        },
      ],
      ownWords: 'Or tell us in your own words',
      label: 'What would you like to learn or achieve?',
      placeholder:
        'Example: I want to work in a hotel but I don’t know which qualification is suitable for me.',
      samplesLabel: 'You can also try these sample goals:',
      samples: [
        { label: 'I want to become a chef', goal: 'I want to become a chef.' },
        { label: 'I want to work abroad', goal: 'I want to work abroad.' },
        { label: 'I want to learn caregiving', goal: 'I want to learn caregiving.' },
        { label: 'I want to be a barista', goal: 'I want to be a barista.' },
        {
          label: 'I want to improve my computer skills',
          goal: 'I want to improve my computer skills.',
        },
        // The one idea that shows the assessment route: experience without a certificate.
        {
          label: 'Get my skills certified',
          goal: 'I’ve worked as a welder for 5 years but I don’t have an NC.',
        },
        {
          label: 'Marunong akong mag-ayos ng computer',
          goal: 'Marunong akong mag-ayos ng computer.',
        },
      ],
      submit: 'Get recommendation',
      pending: 'Finding a starting point for you…',
      empty: 'Describe your career goal or skills to get started.',
      saved: 'Your results are saved to My Progress.',
      signInToSave: 'Sign in to save your progress',
      last: 'Your last submitted goal',
      useAgain: 'Use again',
      // Two ways to search: a goal in a sentence, or a list of skills or jobs (each matched on its own).
      modes: {
        label: 'How would you like to search?',
        goal: 'My goal',
        skills: 'A skill or job',
      },
      skills: {
        lead: 'List the skills you have or the jobs you want. We match each one to TESDA qualifications.',
        label: 'Your skills or the jobs you want',
        help: 'Separate them with commas, for example: welding, blueprint reading.',
        placeholder: 'Example: welding, electrician, customer service',
        examplesLabel: 'Try one:',
        examples: [
          'Welding',
          'Electrician',
          'Cooking, baking',
          'Customer service',
          'Computer repair',
        ],
        empty: 'Type at least one skill or job to get started.',
        last: 'Your last skills search',
      },
    },
    // The submitted goal, above steps 2 to 4.
    summary: {
      label: 'Your goal',
      skillsLabel: 'Your skills or jobs',
      change: 'Change goal',
      changeSkills: 'Change skill or job',
      saved: 'Saved to My Progress',
      save: 'Save to profile',
      saving: 'Saving…',
      retry: 'Try saving again',
    },
    // Saving a journey started as a guest, after signing in (US-02).
    save: {
      done: (parts: readonly string[]) => `Saved to My Progress: ${list(parts)}.`,
      goal: 'your goal',
      answers: 'your answers',
      check: 'your readiness check',
      failed: (saved: readonly string[], message: string) =>
        saved.length
          ? `We saved ${list(saved)}, but not the rest. ${message}`
          : `We couldn’t save your journey. ${message}`,
      syncFailed: 'Your latest answers aren’t saved yet.',
    },
    start: {
      heading: 'Your starting point',
      lead: 'Based on your submitted goal and the details you’ve shared.',
      goal: 'Career goal',
      exploring: 'Still exploring',
      experience: 'Experience',
      years: (years: number) =>
        `${years.toLocaleString('en-US')} ${years === 1 ? 'year' : 'years'}`,
      notSpecified: 'Not specified',
      certification: 'Certification',
      certified: 'Reported certification',
      none: 'None',
      unsure: 'Not sure',
      intent: 'Detected intent',
      intents: {
        training_recommendation: 'Training recommendation',
        training_and_assessment: 'Training and assessment',
        assessment_recommendation: 'Assessment recommendation',
        career_exploration: 'Career exploration',
        unknown: 'Unknown',
      },
      skills: (skills: readonly string[]) => `Skills you mentioned: ${skills.join(', ')}`,
    },
    followUp: {
      heading: 'A little more about you',
      lead: 'These details help us suggest a suitable starting point.',
      experienceWelder: 'Do you already have welding experience?',
      experience: 'How much experience do you have in your intended field?',
      experienceOptions: {
        none: 'No experience',
        'under-1': 'Less than 1 year',
        '1-3': '1–3 years',
        'over-3': 'More than 3 years',
      },
      certification: 'Do you currently hold a related certification?',
      certificationOptions: { yes: 'Yes', no: 'No', unsure: 'I’m not sure' },
      // A driving goal that matched several driving qualifications: the answer picks one (BUG-11).
      vehicle: 'What will you drive?',
      vehicleOptions: {
        light: 'A car, van or jeepney',
        bus_truck: 'A bus, or a truck without a trailer',
        trailer: 'A truck with a trailer',
      } as Record<string, string>,
      choose: 'Choose an answer',
    },
    matches: {
      heading: 'Qualifications for you',
      lead: 'These match your goal and experience. Choose one to check your readiness for it.',
      leadNone: 'Pick one from the full list, or describe your goal another way.',
      viewAll: 'View all qualifications',
      // The link when there are matches: opens the library with just them, to compare.
      compare: 'Compare them in the Qualifications Library',
      loading: 'Finding qualifications for you…',
      none: 'We couldn’t find a clear match. Choose a qualification from the full list below, or describe a more specific career goal.',
      topMatch: 'Best match',
      // A qualification the learner picked from the full list (US-03).
      yourChoice: 'Your choice',
      goalMatch: 'Goal match',
      goalMatchScore: (score: number) => `Goal match: ${score}%`,
      // Under a low goal or skill match: the words only partly fit this qualification.
      weakerMatch: 'Weaker match',
      hint: 'How closely this qualification fits the goal you described. It’s guidance, not a guarantee.',
      rate: (skills: number) =>
        `Rate its ${figure(skills)} ${skills === 1 ? 'skill' : 'skills'} to see your strengths and gaps.`,
      relevant: 'Relevant skills',
      develop: 'Skills to develop',
      check: 'Check my readiness',
      // A skills search: what it matched with, what it couldn't use, and the way to centers for each result.
      skillsLead:
        'These match the skills and jobs you listed. Find training centers, or check your readiness.',
      skillsNone:
        'We couldn’t match these skills or jobs. Try a job title such as “electrician”, or describe your goal instead.',
      searched: (terms: readonly string[]) => `Matched with: ${terms.join(', ')}`,
      unmatched: (terms: readonly string[]) =>
        `Not used: ${terms.join(', ')}. These don’t name a skill or job TESDA trains for.`,
      skillMatch: 'Skill match',
      skillMatchScore: (score: number) => `Skill match: ${score}%`,
      centers: 'Find training centers',
      // A goal's qualification: on to the centers near the learner, starting with how far they can go.
      nearYou: 'Find centers near you',
      other: 'Or choose any qualification to explore',
      careers: (careers: readonly string[]) => `Sample career options: ${careers.join(', ')}`,
    },
    // A skills search's related occupations (US-20): the jobs the matches lead to, from the catalog's possible jobs.
    occupations: {
      heading: 'Related occupations',
      lead: 'Jobs these qualifications lead to, from TESDA’s Training Regulations. Choose one to see its skills and qualifications.',
      leadsTo: (count: number) =>
        count === 1
          ? 'One TESDA qualification leads to this job.'
          : `${figure(count)} TESDA qualifications lead to this job.`,
      skills: 'Core skills',
      noSkills: 'No core skills are listed for this qualification yet.',
    },
    // Steps 3 and 4 need a qualification, and a goal with no match has none until the learner picks one.
    choose: {
      heading: 'Choose a qualification first',
      body: 'Pick a qualification from your matches or the full list, then check your readiness for it.',
      action: 'Go to your matches',
    },
    why: {
      heading: 'Why we ask',
      relevant: 'Your experience should be relevant to the selected qualification.',
    },
    readiness: {
      kicker: 'Know your starting point',
      heading: 'Assessment readiness',
      lead: (name: string) => `${name}: recognize your strengths and discover what to build on.`,
      none: 'No competencies are listed for this qualification yet.',
      progress: (rated: number, total: number) =>
        `${figure(rated)} of ${figure(total)} skills rated`,
      part: (part: number, parts: number, category: string) =>
        `Part ${part} of ${parts} · ${category} skills`,
      single: (category: string) => `${category} skills`,
      answers: {
        confident: 'I can do this confidently',
        some_experience: 'I have some experience',
        not_familiar: 'I am not familiar with this',
      },
      previous: 'Previous part',
      next: (category: string) => `Next: ${category} skills`,
      analyze: 'Analyze my skills',
      analyzing: 'Analyzing your skills…',
      failed: (message: string) =>
        `We couldn’t complete your readiness check. Your answers are still here. ${message}`,
      // Nothing is sent until every skill is rated (US-06).
      unanswered: (left: number, category: string) =>
        `Rate every skill before you analyze. ${figure(left)} ${left === 1 ? 'is' : 'are'} still unrated, starting in ${category} skills.`,
    },
    pathway: {
      pending: {
        heading: 'Finish your readiness check to see your recommendation',
        body: (name: string) =>
          `Whether training or an NC assessment comes next for ${name} depends on the skills you rate.`,
        action: 'Go to the readiness check',
      },
      verdicts: {
        high: { headline: 'Apply for the NC assessment', action: 'See assessment schedules' },
        moderate: {
          headline: 'Take focused training, then the NC assessment',
          action: 'Find training near you',
        },
        low: { headline: 'Take training first', action: 'Find training near you' },
      },
      for: (name: string) => `For ${name}`,
      score: 'Your readiness',
      strengths: 'Your strengths',
      improve: 'Skills to improve',
      noStrengths: 'No competencies marked confident yet.',
      noGaps: 'No self-reported gaps.',
      basedOn:
        'Based on your last submitted answers for this qualification. To update it, change your answers in the readiness check and select Analyze my skills.',
      // The answers changed after this result was worked out (US-06).
      changed:
        'You’ve changed your answers since this result. Analyze your skills again to update it.',
      disclaimer:
        'This self-reported score is not an official competency assessment result. Formal assessment is subject to official eligibility and requirements.',
      yourPathway: 'Your pathway',
      follow: 'Follow this pathway',
      cart: {
        add: 'Add to My Progress',
        added: 'Added to My Progress',
        view: 'View My Progress',
        hint: 'Save this qualification and track your next steps.',
      },
      following: 'Adding to My Progress…',
      followed: 'Added to My Progress. Tick off each step as you complete it.',
      already: 'You’re already following this pathway. Find it under My Progress.',
      diagnostics: 'Recommendation diagnostics',
      // The personalized report under the verdict (POST /recommendations/report), in tabs. Its sentences come from the
      // API, worked out from the learner's answers, the catalog and the rankings; these are the words around them.
      report: {
        loading: 'Preparing your report…',
        updating: 'Updating your report…',
        place: {
          legend: 'Where to look for options',
          region: 'Your region',
          anyRegion: 'Choose your region',
          mode: 'Preferred training',
          anyMode: 'Any',
          scholarship: 'I need a scholarship',
          help: 'These only sort and explain the options. They aren’t saved.',
        },
        alsoConsider: 'Also worth considering',
        improve: 'Skills you should improve',
        noGaps: 'You didn’t report any skill gaps.',
        moreSkills: (n: number) => `${figure(n)} more ${n === 1 ? 'skill' : 'skills'}`,
        priority: { high: 'High priority', medium: 'Medium priority', low: 'Lower priority' },
        status: {
          confident: 'Confident',
          some_experience: 'Some experience',
          not_familiar: 'Not familiar',
          not_answered: 'Not rated',
        },
        actions: { learn: 'Must learn', practice: 'Practice', demonstrate: 'Be ready to show' },
        basis: {
          required_unit: 'A listed unit you reported not knowing',
          reported_gap: 'A gap you reported',
          general_recommendation: 'General recommendation',
        },
        how: 'How to work on it',
        evidence: 'Based on',
        why: 'Why we recommend these',
        topics: {
          strengths: 'Your strengths',
          skill_gaps: 'Your skill gaps',
          career_goal: 'Your career goal',
          assessment_readiness: 'Your assessment readiness',
          employment: 'Your employment prospects',
        },
        consider: 'Other things to consider',
        options: 'Training and assessment options',
        noOptions:
          'No training programs or assessment schedules are listed for this qualification yet.',
        kinds: { training: 'Training', assessment: 'Assessment' },
        statuses: {
          confirmed: 'Verified',
          needs_verification: 'Needs verification',
        },
        distance: (km: number) => `About ${figure(km)} km from your region’s center`,
        starts: (day: string) => `Starts ${day}`,
        scheduled: (day: string) => `Assessment on ${day}`,
        noDate: 'Date not listed',
        cost: (amount: string) => `Training cost ${amount}`,
        fee: (amount: string) => `Assessment fee ${amount}`,
        hours: (n: number) => `${figure(n)} hours`,
        seats: (n: number) => `${figure(n)} ${n === 1 ? 'seat' : 'seats'} left`,
        scholarship: 'Scholarship open',
        allOptions: 'See all options in Training & Assessment',
        steps: 'Your next steps',
        nextAction: 'Your next action',
      },
      // Floating at the foot of the screen under the recommendation. The answers measure how well matching works
      // (Reports, Recommendation feedback).
      feedback: {
        question: 'Are you satisfied with this recommendation?',
        help: 'Your answer helps us improve recommendations. We keep the scores behind it, not the words of your goal.',
        yes: 'Yes',
        no: 'No',
        thanks: 'Thank you for your answer.',
        why: 'Thank you. What didn’t fit? This is optional.',
        reasonsLabel: 'What didn’t fit',
        reasons: {
          wrong_qualification: 'It’s the wrong qualification for my goal',
          readiness_off: 'The readiness result doesn’t seem right',
          pathway_not_helpful: 'The suggested pathway isn’t helpful',
        },
        explained: 'Thank you. That tells us what to improve.',
        // After the wrong qualification (PATCH with wanted_qualification_code).
        wanted: {
          question: 'Which qualification did you want? This is optional.',
          label: 'Qualification',
          send: 'Send',
          skip: 'Skip',
        },
        // A box the learner ticks to share their goal's words (POST …/goal). It starts unticked; the privacy policy's
        // "Your goal's words, only if you share them" says the same.
        share: {
          label: 'Share the words of my goal to improve matching',
          detail:
            'The pilot team reads them, takes out anything personal, and uses them to test and train matching, which can run on Google Colab. They’re kept without your name or account, so they can’t be found later to delete.',
          send: 'Share my goal',
          shared: 'Thank you for sharing your goal. It helps us improve matching.',
        },
        // Hide for now tucks the question into a small button that brings it back; Close puts it away once answered.
        later: 'Hide for now',
        reopen: 'Rate this recommendation',
        close: 'Close',
      },
    },
  },
  // Training & Assessment (classic/training_view.py).
  training: {
    hero: {
      lead: 'Discover TESDA-accredited training centers and assessment centers near you or in any location.',
    },
    // Above the page at /training: Explore has replaced it.
    previous: {
      tag: 'Previous version',
      text: 'This is the earlier version of this page. The new Explore map finds centers from what you can do.',
      link: 'Go to Explore',
    },
    useLocation: 'Use my location',
    search: 'Search centers',
    searchPlaceholder: 'Search by location, center name, or program…',
    loadFailed:
      'We couldn’t load the training and assessment list. Your search and filters are still here.',
    retryLoad: 'Try loading the list again',
    staleResults: 'Showing the last loaded results. They may be out of date.',
    kinds: { training: 'Training center', assessment: 'Assessment center' },
    filters: {
      heading: 'Filters',
      // Read after the heading: "Filters, 2 on".
      count: (n: number) => `${figure(n)} on`,
      clear: 'Clear all',
      hide: 'Hide filters',
      show: 'Show filters',
      // Filters apply as they change: this folds the panel to show what they found.
      apply: 'Apply Filters',
      type: 'Type',
      location: 'Location',
      region: 'Regions',
      province: 'Province',
      qualification: 'Qualification / Skills',
      useCurrent: 'Use my current location',
      locationHelp:
        'Your browser asks first. We round your location to about 100 m and never save it. We use it to measure distances and, when you ask for directions, share it with an OpenStreetMap routing service to plan the route.',
      locating: 'Finding your approximate location…',
      locationErrors: {
        denied: 'Location access was declined. Search a place or choose a region instead.',
        unavailable: 'Your location couldn’t be found. Search a place or choose a region instead.',
        unsupported:
          'This browser can’t share a location. Search a place or choose a region instead.',
        // The page is on plain HTTP (a test server): browsers share a location only with HTTPS pages.
        insecure:
          'Your browser shares a location only with secure (HTTPS) pages. Search a place or choose a region instead.',
      },
      place: 'Search location',
      placePlaceholder: 'Search location…',
      radius: 'Radius',
      allDistances: 'All Distances',
      // A radius as the filter panel lists it: "50 KM".
      radiusOption: (km: number) => `${figure(km)} KM`,
      withinRadius: (km: number) => `Within ${figure(km)} km`,
      radiusNeedsLocation: 'Turn on your location or search a place to apply a radius.',
      placeNotFound: (text: string) =>
        `We couldn’t find “${text}”. Try a city, province or region name.`,
      yourLocation: 'Your location',
      allRegions: 'All Regions',
      allProvinces: 'All Provinces',
      noProvinces: 'No provinces listed yet',
      noProvincesInRegion: 'No provinces listed for this region',
      anyQualification: 'All Qualifications',
      addQualification: 'Add a qualification',
      removeQualification: (name: string) => `Remove ${name}`,
      mode: 'Mode of Delivery',
      anyMode: 'All Modes',
      availability: 'Availability',
      anyTime: 'Anytime',
      scholarship: 'Scholarships',
      scholarshipHelp:
        'Applies to training centers. A scholarship listed isn’t a guaranteed award.',
    },
    delivery: {
      institution_based: 'In a training center',
      enterprise_based: 'At a workplace',
      community_based: 'In the community',
      online: 'Online',
    },
    availability: { '30': 'Starts within 30 days', '90': 'Starts within 3 months' },
    sortLabel: 'Sort results',
    sorts: { nearest: 'Nearest first', soonest: 'Soonest start', name: 'Name (A–Z)' },
    results: {
      heading: (n: number) => `All results (${figure(n)})`,
      loading: 'Loading centers…',
      // The page asks for the learner's location as it opens, and loads only their area (US-08).
      locating: 'Finding your location to show centers near you…',
      skipLocation: 'Show all centers instead',
      // Distances are as the crow flies, from a point that may itself be rounded (US-08).
      distancesFrom: (label: string) => `Approximate distances from ${label}`,
      fromYou: 'your location',
      withinRadius: (km: number, label: string) => `Within ${figure(km)} km of ${label}`,
      unconfirmedHeading: 'Centers with unconfirmed locations',
      unconfirmedDistance: 'Check with these centers to find out how far away they are.',
      noneWithinRadius: (km: number) =>
        `No centers with a confirmed location within ${figure(km)} km`,
      radiusPending: 'Share your location or search a place to apply the selected radius.',
      showAllDistances: 'Show all distances',
      sortHint: 'Turn on your location or search a place to sort by distance.',
      truncated: 'Some listings aren’t shown. Choose a qualification to narrow your search.',
      none: {
        heading: 'No centers match your search',
        body: 'Try another place or qualification, or select Clear all.',
        radiusBody: 'Try a larger radius or show all distances to find more centers.',
      },
      // The filters in use, when nothing matches them (US-07).
      active: (filters: readonly string[]) => `Filters on: ${filters.join(' · ')}`,
      others: (n: number) => `Other centers (${figure(n)})`,
      showMore: (n: number) => `Show more (${figure(n)} more)`,
      viewDetails: 'View details',
      viewDetailsOf: (name: string) => `View details: ${name}`,
      mapToggle: { show: 'Show map', hide: 'Hide map' },
    },
    summary: {
      noPrograms: 'No programs listed yet',
      programs: (n: number) => `${figure(n)} ${n === 1 ? 'program' : 'programs'}`,
      nextBatch: (day: string) => `Next batch ${day}`,
      flexible: 'Flexible start',
      noAssessments: 'No upcoming assessments yet',
      accredited: (n: number) =>
        `Accredited for ${figure(n)} ${n === 1 ? 'qualification' : 'qualifications'} · ask for assessment dates`,
      assessments: (n: number) => `${figure(n)} upcoming ${n === 1 ? 'assessment' : 'assessments'}`,
      next: (day: string) => `Next ${day}`,
    },
    center: {
      nearest: 'Nearest to you',
      away: (km: string) => `About ${km} away`,
      saved: 'Saved',
      save: 'Save this center',
      unsave: 'Remove from saved centers',
      savedNotice: 'Center saved. You’ll find it in My Progress.',
      viewSaved: 'View saved centers',
      saveFailed: 'This center couldn’t be saved. Try again.',
      unsaveFailed: 'This center couldn’t be removed from your saved centers. Try again.',
      // US-0014: a center without coordinates is listed but has no pin, distance or directions.
      noLocation: 'Location not confirmed',
      directions: 'Get directions',
      getRoute: 'Get route',
      hideRoute: 'Hide route',
      viewOnMap: 'View on map',
      website: 'Website',
      googleMaps: 'Google Maps',
      googleMapsHelp: 'Turn-by-turn directions in Google Maps',
    },
    routes: {
      finding: 'Finding routes…',
      label: 'Travel mode',
      modes: { car: 'by car', bike: 'by bike', foot: 'on foot', plane: 'in the air' },
      modeNames: { car: 'car', bike: 'bike', foot: 'walking' },
      road: (km: string, time: string, mode: string) => `${km} · about ${time} ${mode}`,
      fromYou: 'From your approximate location, without traffic.',
      estimateLabel: 'Straight-line distance · estimated time by car',
      estimateComparison:
        'Road route, without traffic. Its starting point is rounded to about 100 m for privacy, so distance and time may differ from the straight-line estimate in the list and map popup.',
      flight: (from: string, to: string, time: string) =>
        `${from} to ${to} · about ${time} in the air`,
      flightNote: (between: string, toAirport: string, fromAirport: string) =>
        `An estimate from the ${between} between the airports, not an airline schedule: check airlines for flights and fares. Allow time to reach the airport (${toAirport} from you), check in, and travel ${fromAirport} on to the center.`,
      missing: (modes: readonly string[]) =>
        `No ${modes.join(' or ')} route could be loaded right now.`,
      retry: 'Try again',
      unavailable: 'Directions can’t be loaded right now. Try again shortly, or open Google Maps.',
    },
    programs: {
      heading: (n: number) => `Training programs (${figure(n)})`,
      none: 'No programs are listed here for your search yet.',
      viewAll: 'View all',
      fewer: 'Show fewer',
      details: 'Program details',
      fit: (score: number) => `${score}% fit`,
      scholarship: 'Scholarship open',
      sampleScholarship: 'Sample data',
      scholarshipCloses: (day: string) => `Scholarship closes ${day}`,
      scholarshipCount: (count: number) => `${figure(count)} qualifications with open scholarships`,
      moreScholarships: (count: number) => `Show ${figure(count)} more programs`,
      fewerScholarships: 'Show fewer programs',
      why: 'Why this program?',
      whyNote: 'Fit considers your goal, location, start date and preferences.',
      hours: (n: number) => `${figure(n)} hours`,
      flexibleStart: 'Flexible start',
      starts: (day: string) => `Starts ${day}`,
      started: (day: string) => `Started ${day}`,
      free: 'Free',
      // A cost or fee the listing doesn't give (US-08).
      notProvided: 'Not provided',
    },
    program: {
      where: 'Where',
      how: 'How',
      duration: 'Duration',
      starts: 'Starts',
      ends: 'Ends',
      cost: 'Cost',
      slots: 'Slots',
      learners: (n: number) => `${figure(n)} learners`,
      confirm:
        'Confirm the schedule, fees and requirements with the training center before you enroll.',
      close: 'Close',
    },
    schedules: {
      heading: (n: number) => `Upcoming assessments (${figure(n)})`,
      none: 'No upcoming assessments are listed here for your search yet.',
      timezone: 'Times are in Philippine time.',
      seats: (left: number, slots: number) => `${figure(left)} of ${figure(slots)} seats left`,
      noFee: 'No fee',
      fee: (amount: string) => `${amount} fee`,
      full: 'Fully booked',
      apply: 'Apply',
    },
    // Reviewing an assessment application before it's sent (US-09).
    apply: {
      heading: 'Apply for this assessment',
      qualification: 'Qualification',
      center: 'Assessment center',
      when: 'When',
      philippineTime: 'Philippine time',
      fee: 'Fee',
      review:
        'The assessment center reviews each application. Applying doesn’t reserve a seat: you’ll see the center’s decision in My Progress.',
      submit: 'Send application',
      pending: 'Sending your application…',
      cancel: 'Cancel',
      sent: 'Application sent',
      receipt: (reference: string, status: string) =>
        `Reference ${reference} · Status: ${status}. The center will review it.`,
      statuses: {
        pending: 'Awaiting review',
        approved: 'Approved',
        rejected: 'Not approved',
        withdrawn: 'Withdrawn',
        completed: 'Completed',
      },
      toProgress: 'Go to My Progress',
      close: 'Close',
    },
    map: {
      label: 'Map of training and assessment centers',
      loading: 'Loading the map…',
      none: 'No centers match this search yet.',
      loadingCenters: 'Loading centers…',
      // US-0025: the list failed, which is not the same as no centers.
      unavailable: 'Centers couldn’t be loaded. Try again from the list.',
      tilesFailed: 'Some map tiles could not load. The list of centers still works.',
      failed: 'The map could not load. The list of centers still works.',
      vectorFailed: 'The detailed map could not load, so the OpenStreetMap map is shown instead.',
      contextLost: 'The map stopped drawing. Restoring it…',
      legend: { training: 'Training center', assessment: 'Assessment center' },
      locate: 'Show centers near me',
      layers: 'Map layers',
      layersButton: 'Layers',
      basemaps: { map: 'Map', light: 'Light', standard: 'OpenStreetMap', satellite: 'Satellite' },
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      north: 'Turn the map back to north',
      threeD: 'Show buildings in 3D',
      threeDButton: '3D',
      threeDNotes: {
        zoomIn: 'Zoom in to see buildings in 3D.',
        noHeights: 'No building heights are recorded here yet, so buildings stay flat.',
        noBuildings: 'No buildings are mapped here yet.',
      },
      yourLocation: 'Your approximate location',
      dragPin: 'Drag to measure from a more exact spot',
      copy: 'Copy a link to this location',
      copied: 'Link to this location copied.',
      copyFailed: (url: string) => `Couldn’t copy. The link is ${url}`,
      pin: (name: string, kind: string) => `${name}, ${kind.toLowerCase()}`,
      cluster: (count: number) => `${count} centers here: zoom in`,
      together: (count: number) => `${count} centers at this spot`,
      routeLabel: (label: string) => `${label}: show this route`,
      // Read out by screen readers when the map itself has focus.
      canvas: 'Map. Arrow keys move it, plus and minus zoom.',
      close: 'Close',
      credits: 'Map credits',
      gestures: {
        touch: 'Use two fingers to move the map',
        windows: 'Use Ctrl + scroll to zoom the map',
        mac: 'Use ⌘ + scroll to zoom the map',
      },
    },
  },
  // My Progress (classic/app.py show_progress, and its goals, certifications, pathways and applications).
  progress: {
    hero: {
      title: 'Every step counts.',
      accent: 'Watch your skills grow.',
    },
    loading: 'Loading your progress…',
    sections: {
      label: 'My Progress sections',
      qualifications: 'Qualifications',
      centers: 'Saved centers',
      milestones: 'Milestones',
      pathways: 'Pathways',
      readiness: 'Readiness',
      history: 'Recommendations',
    },
    milestones: {
      heading: 'Milestones and badges',
      lead: 'Small wins add up. These badges update from the progress you save here.',
      earned: (count: number, total: number) => `${count} of ${total} badges earned`,
      earnedLabel: 'Earned',
      inProgress: 'In progress',
      count: (current: number, target: number) => `${current} / ${target}`,
      certificateNote:
        'The certificate badge counts records you add, including self-reported certificates. Check each certificate’s verification status under Goals & certificates.',
      badges: {
        qualifications: {
          title: 'Explore three qualifications',
          description: 'Save three qualifications to your learning collection.',
        },
        steps: {
          title: 'Complete five pathway steps',
          description: 'Mark five checklist steps complete across your pathways.',
        },
        pathway: {
          title: 'Finish a pathway',
          description: 'Complete every step in one saved pathway.',
        },
        readiness: {
          title: 'Check your readiness three times',
          description: 'Complete three readiness checks to see how your skills change.',
        },
        goal: {
          title: 'Achieve a personal goal',
          description: 'Mark one of your goals as achieved.',
        },
        certificate: {
          title: 'Record a certificate',
          description: 'Add a certificate to your records.',
        },
      },
    },
    qualifications: {
      heading: 'My qualification goals',
      lead: 'Your picks from the Qualifications Library and Find my pathway, all in one place.',
      add: 'Add a qualification',
      saved: (count: number) =>
        `${count} ${count === 1 ? 'qualification' : 'qualifications'} saved`,
      overview: 'Your learning collection',
      overviewBody:
        'Choose your qualifications. Follow your steps. Build toward your next opportunity.',
      active: 'Pathway in progress',
      completed: 'Pathway complete',
      emptyHeading: 'Build your learning collection',
      empty:
        'Browse the Qualifications Library and use “Add to My Progress” to save a qualification here.',
      savedGoal: 'Saved qualification',
      goalAchieved: 'Goal achieved',
      noPathway: 'No pathway selected yet',
      choosePathway: 'Explore a pathway to plan your next steps for this qualification.',
      explore: 'Explore this pathway',
      checklist: 'Pathway checklist',
      checklistHelp: 'Based on the steps you mark complete.',
      steps: (done: number, total: number) => `${done} of ${total} steps completed`,
      next: 'Next step',
      allDone: 'All pathway steps completed.',
      noSteps: 'No pathway steps available yet.',
      otherPathways: 'Other saved pathways',
      view: 'View pathway steps',
      training: 'Training progress',
      bsrsPending: 'BSRS not connected',
      bsrsHelp: 'A training percentage will be available when BSRS training records are connected.',
      remove: 'Remove',
      removing: 'Removing…',
      removeFailed: 'This qualification couldn’t be removed. Try again.',
      removed:
        'Qualification removed. Add it again from the Qualifications Library to resume your steps.',
    },
    centers: {
      heading: 'My saved centers',
      lead: 'Training and assessment centers you bookmarked on the map.',
      saved: (count: number) => `${count} ${count === 1 ? 'center' : 'centers'} saved`,
      find: 'Find centers',
      emptyHeading: 'Keep the centers you’re considering',
      empty:
        'On the map, open a training or assessment center and press its bookmark to save it here.',
      savedFor: (qualification: string) => `Saved while exploring ${qualification}`,
      savedOn: (day: string) => `Saved ${day}`,
      notListed: 'No longer listed. Contact the center to confirm it still offers this.',
      viewOnMap: 'View on map',
      directions: 'Directions',
      remove: 'Remove',
      removing: 'Removing…',
      removeLabel: (name: string) => `Remove ${name} from saved centers`,
      removeFailed: 'This center couldn’t be removed. Try again.',
      removed: 'Center removed from your saved centers.',
      loadFailed: 'Your saved centers couldn’t be loaded. Try again.',
      retry: 'Try again',
    },
    // The next useful step (US-10), in this order: a pathway with steps left, an application in review, a
    // recommendation whose qualification has no readiness check yet, the latest recommendation, else the finder.
    continue: {
      heading: 'Continue your journey',
      pathway: (title: string) => `You’re following ${title}.`,
      pathwayAction: 'Continue your pathway',
      application: (name: string) => `Your application for ${name} is with the assessment center.`,
      applicationAction: 'View your application',
      readiness: (name: string) =>
        `You chose ${name}. Check your readiness to see whether training or an assessment comes next.`,
      readinessAction: 'Check your readiness',
      resume: (goal: string) => `Pick up your goal: “${goal}”.`,
      resumeAction: 'Continue in Find my pathway',
      start: 'Tell us what you’d like to achieve, and we’ll suggest qualifications and a pathway.',
      startAction: 'Get started',
      // A saved recommendation whose qualification the catalog no longer has (US-10).
      unavailable:
        'The qualification saved with this goal isn’t in the catalog any more. You can explore others.',
    },
    stats: {
      sessions: 'Saved recommendations',
      sessionsHelp: 'Your recent recommendation history.',
      checks: 'Readiness checks',
      latest: 'Latest readiness',
      latestHelp: 'Your most recent self-reported skills check, not an official assessment.',
      none: '—',
    },
    readiness: {
      heading: 'Readiness over time',
      lead: 'Self-reported checks, for you to see how your own skills change. Not an official assessment.',
      qualification: 'Qualification',
      empty: 'Complete an Assessment Readiness check while signed in to start your history.',
      table: 'Your readiness checks',
      date: 'Date',
      score: 'Readiness',
      level: 'Level',
      compareFrom: 'Compare from',
      compareTo: 'with',
      // Fewer than two checks for the qualification (US-11).
      single:
        'Check your readiness for this qualification again after practice or training to see how it changes.',
      change: (from: string, to: string, points: number) =>
        points === 0
          ? `No change from ${from} to ${to}.`
          : `${points > 0 ? 'Up' : 'Down'} ${Math.abs(points)} ${Math.abs(points) === 1 ? 'point' : 'points'} from ${from} to ${to}.`,
      // The two checks asked about different competencies (US-11).
      differs:
        'These two checks asked about different skills, so their scores aren’t a like-for-like comparison.',
      checkAgain: 'Check again',
    },
    history: {
      heading: 'Recommendation history',
      empty: 'Goals you submit while signed in appear here.',
      noQualification: 'No matching qualification yet',
      routes: {
        ADDITIONAL_QUESTIONS: 'Let’s fill in a few details',
        TRAINING_AND_ASSESSMENT: 'Training + Assessment',
        ASSESSMENT_READINESS: 'Assessment Readiness Check',
        SKILL_GAP_CHECK: 'Skill Gap Check',
      },
      open: 'Continue',
    },
    activity: {
      heading: 'Recent activity',
      lead: 'A timeline of the recommendations and records you have saved.',
      empty: 'Your recent activity will appear here as you save progress.',
      types: {
        recommendation: 'Recommendation saved',
        readiness: 'Readiness check saved',
        pathway: 'Pathway saved',
        pathwayUpdated: 'Pathway updated',
        application: 'Assessment application submitted',
        applicationUpdated: 'Assessment application updated',
        goal: 'Goal added',
        goalUpdated: 'Goal updated',
        certification: 'Certificate recorded',
      },
    },
    pathways: {
      heading: 'My pathways',
      suggested: 'Recommended pathways to follow',
      empty: 'Follow a recommended pathway from Find my pathway to track it here.',
      complete: (percent: number) => `${percent}% complete`,
      completed: 'Completed',
      failed: 'That step couldn’t be saved. Try again.',
    },
    applications: {
      heading: 'My assessment applications',
      empty: 'Apply for an assessment from Training & Assessment.',
      results: { competent: 'Competent', not_yet_competent: 'Not yet competent' },
      withdraw: 'Withdraw',
      confirmHeading: 'Withdraw this application?',
      confirmBody:
        'The assessment center stops reviewing it. To be assessed later, you’ll need to apply again.',
      confirm: 'Withdraw application',
      withdrawing: 'Withdrawing…',
      keep: 'Keep it',
      withdrawn: 'Your application was withdrawn.',
    },
    goals: {
      heading: 'My goals',
      empty: 'A small goal is a good place to start. Add your first one below.',
      statuses: { active: 'Active', achieved: 'Achieved', archived: 'Archived' },
      achieve: 'Mark achieved',
      add: 'Add a goal',
      title: 'New goal',
      titlePlaceholder: 'For example: Earn my SMAW NC II this year',
      target: 'Target qualification (optional)',
      targetDateOptional: 'Target date (optional)',
      targetDate: 'Target date',
      noTargetDate: 'No target date set',
      setTargetDate: 'Set target date',
      changeTargetDate: 'Change target date',
      saveTargetDate: 'Save date',
      cancelTargetDate: 'Cancel',
      targetDateSaved: 'Target date saved.',
      dueToday: 'Due today',
      dueIn: (days: number) => `Due in ${days} ${days === 1 ? 'day' : 'days'}`,
      overdue: (days: number) => `Overdue by ${days} ${days === 1 ? 'day' : 'days'}`,
      none: 'None',
      submit: 'Add goal',
      missing: 'Describe your goal first.',
    },
    certifications: {
      heading: 'My certifications',
      empty: 'Keep the qualifications you’ve earned in one place.',
      verified: 'Verified',
      selfReported: 'Self-reported',
      number: (number: string) => `No. ${number}`,
      add: 'Add a certification',
      title: 'Certificate title',
      titlePlaceholder: 'For example: SMAW NC I',
      qualification: 'Related qualification (optional)',
      certificateNumber: 'Certificate number (optional)',
      issuedOn: 'Issued on (optional)',
      submit: 'Add certification',
      missing: 'Enter the certificate title first.',
    },
    saving: 'Saving…',
  },
  // Skills Explorer (classic/skills_bridge_view.py).
  skills: {
    off: {
      heading: 'Skills Explorer is turned off',
      body: 'This server doesn’t connect to Skills Bridge. Find my pathway and the Qualifications Library work as usual.',
    },
    search: {
      label: 'What skills or roles are you exploring?',
      placeholder: 'I want to be a welder and programmer',
      help: 'You can write a short sentence, or separate skills with commas or new lines. Use up to 25 short terms.',
      privacy:
        'We take out the skill and role words before sending them to Skills Bridge. Your sentence, name, email, account and saved records are not sent.',
      submit: 'Find career matches',
      pending: 'Looking up skills and career connections…',
      empty: 'Describe your skills or a role you’re exploring.',
      // The text held no usable terms, too many, or one too long (the API's reason).
      noTerms:
        'We couldn’t find usable skill or role terms. Try a short sentence or separate terms with commas, with no more than 25 terms of 80 characters each.',
      stillAvailable: 'Your TESDA Track pathways and qualification library remain available.',
    },
    start: {
      heading: 'Start with what you know',
      body: 'Skills Bridge connects your skills with occupations and qualifications. You can then review a role’s skills and international mappings.',
    },
    // The text only asked for ideas ("not sure, suggest"), so nothing was searched (the API's reason).
    suggest: {
      heading: 'Not sure what you want yet?',
      body: 'Skills Explorer needs something you can do or enjoy, like cooking, welding or fixing phones. The Career Map asks about your goal and suggests TESDA programs for you.',
      action: 'Get started',
    },
    results: {
      searched: (terms: readonly string[]) => `Searching Skills Bridge for: ${terms.join(', ')}`,
      source: (when: string) => `Source: Skills Bridge · Retrieved ${when}`,
      unmatched: (terms: readonly string[]) =>
        `Skills Bridge did not resolve some terms: ${terms.join(', ')}. Try more specific skill names.`,
      treatedBoth: (roles: readonly string[], skills: readonly string[]) =>
        `We treated ${roles.join(', ')} as target occupations and ${skills.join(', ')} as capabilities.`,
      treatedRoles: (roles: readonly string[]) =>
        `We treated ${roles.join(', ')} as target occupations and searched occupation titles.`,
      understood: 'How your skills were understood',
      resolution: (term: string, count: string, strength: string) =>
        `${term} — ${count}; ${strength} match`,
      occupationsFound: (n: number) => `${figure(n)} occupation ${n === 1 ? 'title' : 'titles'}`,
      skillsFound: (n: number) => `${figure(n)} related ${n === 1 ? 'skill' : 'skills'}`,
      unknownStrength: 'unknown',
      // Read out when the results show.
      announce: (occupations: number, qualifications: number) =>
        `${figure(occupations)} ${occupations === 1 ? 'occupation' : 'occupations'} and ${figure(qualifications)} linked ${qualifications === 1 ? 'qualification' : 'qualifications'} found.`,
    },
    occupations: {
      heading: 'Occupations to explore',
      captionBoth: 'Title matches and capability matches are shown together.',
      captionRoles:
        'Occupation title match shows how closely a target role name matched the graph.',
      captionSkills:
        'Input skill match measures how strongly your submitted capabilities connect to a role.',
      notAScore: 'It is not a readiness score or a guarantee of eligibility.',
      careerOption: 'Career option',
      titleMatch: 'Occupation title match',
      skillMatch: 'Input skill match',
      matched: (terms: readonly string[]) =>
        `Matched input terms: ${terms.join(', ') || 'Not specified'}`,
      openPosts: (n: number) =>
        `${figure(n)} open ${n === 1 ? 'post' : 'posts'} recorded in Skills Bridge`,
      none: {
        heading: 'No occupation matches yet',
        body: 'Try other skill terms or explore TESDA Track’s qualification library.',
      },
      explore: 'Explore skills & qualifications',
      loading: 'Loading occupation skills and qualifications…',
    },
    linked: {
      heading: 'Qualifications linked to your skills',
      none: 'No promulgated qualifications matched these terms.',
    },
    qualification: {
      fallbackLevel: 'Qualification',
      fallbackTitle: 'Qualification',
      noStatus: 'Status unavailable',
      linkedSkills: (terms: readonly string[]) => `Linked input skills: ${terms.join(', ')}`,
      share: (percent: number) =>
        `Your inputs account for ${percent}% of this qualification’s linked skill content.`,
      reviewDue: (when: string) => `Review due: ${when}`,
      evidence: 'See matching skills',
    },
    delivery: {
      heading: 'Find TESDA training & assessment options',
      unmapped:
        'This Skills Bridge standard is not mapped to a local TESDA catalog code yet. You can search the Qualifications Library or Training & Assessment by title.',
      match: (name: string, code: string) =>
        `Local catalog match: ${name} · ${code}. This is a title/code mapping for discovery, not an equivalency decision.`,
      show: 'Show available sites',
      loading: 'Finding training and assessment sites…',
      none: 'No training or assessment listings are mapped to this qualification yet.',
      noMap: 'No mapped coordinates are available for these listings yet.',
      count: (centers: number) =>
        `${figure(centers)} ${centers === 1 ? 'site' : 'sites'} with listings`,
      open: 'Open in Training & Assessment',
    },
    details: {
      lead: 'Occupation details from your last Explore selection.',
      notFound:
        'Skills Bridge could not find this occupation. Select another result and try again.',
      standards: 'Qualifications for this occupation',
      noStandards: 'No linked qualifications were returned for this occupation.',
      skills: 'Skills to review',
      skillsLead:
        'A preview of up to 50 linked skills, ordered by graph weight. This is a partial taxonomy view, not a complete competency assessment. Tick the skills you already have to see the ones left to explore.',
      known: 'Skills I already have',
      tally: (known: number, remaining: number) =>
        `${figure(known)} self-reported ${known === 1 ? 'strength' : 'strengths'} · ${figure(remaining)} ${remaining === 1 ? 'skill' : 'skills'} remaining in this preview`,
      toExplore: 'Skills to explore',
      skill: 'Skill to explore',
      category: 'Category',
      general: 'General',
      allKnown:
        'You’ve marked every skill in this preview as known. The occupation may have more skills beyond this preview.',
      noSkills: 'No linked skills were returned for this occupation.',
      mappings: 'International mappings',
      mappingsLead:
        'These are mappings reported by Skills Bridge. Suggested and confirmed refer to its review status; neither establishes certification equivalency or guarantees a close occupational fit.',
      fallbackMapping: 'International occupation',
      noFramework: 'Framework not supplied',
      sampleSkills: (skills: readonly string[]) =>
        `Sample linked skills: ${skills.join(', ') || 'Not supplied'}`,
      unspecified: 'Unspecified',
      noMappings:
        'No international mapping was returned for this occupation. No alternative equivalency has been inferred.',
    },
    footer:
      'Skills Bridge data is external to your saved TESDA Track records. Local site listings are shown only when a safe catalog code mapping is available.',
    about: 'About Skills Bridge',
  },
  // Reports, for administrators (classic/app.py show_reports).
  reports: {
    hero: {
      title: 'A clearer view',
      accent: 'of learner progress.',
    },
    period: {
      legend: 'Period',
      from: 'From (optional)',
      to: 'To (optional)',
      help: 'Dates are in Philippine time. Leave either one blank for an open range.',
      order: 'Choose an end date on or after the start date.',
      clear: 'Clear dates',
      all: 'Showing all activity.',
      between: (from: string, to: string) => `Showing activity from ${from} to ${to}.`,
      since: (from: string) => `Showing activity from ${from}.`,
      until: (to: string) => `Showing activity up to ${to}.`,
    },
    loading: 'Loading reports…',
    updating: 'Updating reports…',
    none: '—',
    stats: {
      label: 'Pilot activity',
      learners: 'Learners',
      sessions: 'Saved recommendations',
      checks: 'Readiness checks',
      average: 'Average readiness',
      averageHelp: 'Average self-reported readiness in the selected period.',
      verified: 'Verified certifications',
      seats: 'Open assessment seats',
      seatsHelp: 'Current availability across all listed regions, independent of the date filter.',
    },
    journey: {
      heading: 'Learner journey',
      lead: 'Learners who reached each stage in the selected period.',
      caption: 'Learner counts by journey stage',
      stage: 'Stage',
      learners: 'Learners',
      stages: {
        registered: 'Registered',
        saved_a_recommendation: 'Saved a recommendation',
        checked_readiness: 'Checked readiness',
        applied_for_assessment: 'Applied for assessment',
        certified: 'Certified',
      },
      empty: 'No learner activity in this period. Try a wider date range.',
    },
    demand: {
      heading: 'Demand by qualification',
      lead: 'Qualifications learners matched, chose, checked or applied for in the selected period, busiest first.',
      caption: 'Qualification demand and outcomes',
      qualification: 'Qualification',
      topMatch: 'Best match',
      chosen: 'Chosen',
      checks: 'Readiness checks',
      average: 'Average readiness',
      applications: 'Applications',
      competent: 'Competent',
      certified: 'Certified',
      quiet: (n: number) =>
        `${figure(n)} other ${n === 1 ? 'qualification' : 'qualifications'} had no activity in this period.`,
      empty:
        'No qualification activity in this period. Demand will appear as learners explore pathways.',
    },
    gaps: {
      heading: 'Skill gaps',
      qualification: 'Qualification',
      lead: 'Share of answers that weren’t “I can do this confidently”. High rates suggest where training is needed.',
      caption: (name: string) => `Self-reported skill gaps for ${name}`,
      competency: 'Competency',
      answers: 'Answers',
      gapRate: 'Gap rate',
      loading: 'Loading skill gaps…',
      empty: 'No readiness responses for this qualification in the selected period.',
      noCatalog:
        'Skill gap details will be available when qualifications are added to the catalog.',
    },
    supply: {
      heading: 'Training and assessment supply by region',
      lead: 'What is listed now, whatever the dates.',
      caption: 'Training providers, programs, and assessment seats by region',
      region: 'Region',
      providers: 'Providers',
      programs: 'Programs',
      assessments: 'Upcoming assessments',
      seats: 'Open seats',
      empty: 'No training or assessment supply is listed yet.',
    },
    feedback: {
      heading: 'Recommendation feedback',
      lead: 'Answers to “Are you satisfied with this recommendation?” at the end of Find my pathway, in the selected period.',
      summary: (satisfied: number, answers: number) =>
        `${Math.round((100 * satisfied) / answers)}% satisfied: ${figure(satisfied)} of ${figure(answers)} ${answers === 1 ? 'answer' : 'answers'}.`,
      empty: 'No answers in this period. They appear as learners finish Find my pathway.',
      answers: 'Answers',
      satisfied: 'Satisfied',
      place: {
        caption: 'Satisfaction by where the recommended qualification stood among the matches',
        heading: 'Recommended qualification',
        rows: {
          top_match: 'The best match',
          other_match: 'Another match',
          own_choice: 'Picked from the library',
        },
      },
      reasons: {
        caption: 'Reasons given for No',
        heading: 'Reason',
        rows: {
          wrong_qualification: 'Wrong qualification for the goal',
          readiness_off: 'Readiness result seemed wrong',
          pathway_not_helpful: 'Pathway not helpful',
          none: 'No reason given',
        },
      },
      models: {
        caption: 'Satisfaction by matching model',
        heading: 'Model',
        keywords: 'Keyword matching only',
      },
      qualifications: {
        caption: 'Satisfaction by qualification',
        heading: 'Qualification',
      },
    },
  },
  // A count against a total, as screen readers hear "5/8".
  countOf: (count: number, total: number) => `${figure(count)} of ${figure(total)}`,
  pager: {
    label: 'Pages',
    previous: 'Previous',
    next: 'Next',
    page: (page: number, pages: number) => `Page ${figure(page)} of ${figure(pages)}`,
  },
  service: {
    offline: 'You’re offline. Check your connection, then try again.',
    unreachable: "We can't reach the TESDA-TRACK service right now. Please try again shortly.",
    // Shown when the API refuses a request without saying why.
    requestFailed: 'The request could not be completed.',
    // Shown when the API rejects a form's input without a message for it.
    checkInput: 'Please check your input.',
  },
  // A page that can't load: the API is unreachable, or part of the app failed to download or show.
  unavailable: {
    loading: 'Loading TESDA Track…',
    heading: "We can't load TESDA Track right now",
    body: 'Your saved progress is safe. Try again in a moment.',
    retry: 'Try again',
  },
  // Signing in, creating an account, and the account menu. The wording is the Streamlit app's account panel
  // (classic/app.py show_account) and its redesign (classic/portal/account.py).
  account: {
    signIn: 'Sign in',
    close: 'Close',
    // Shown in the sign-in dialog when a request finds the session has ended.
    expired: 'Your session has expired. Please sign in again.',
    checking: 'Checking your account…',
    exploring: {
      heading: 'Just exploring?',
      body: 'You can find a pathway and browse qualifications without an account.',
    },
    // "Sign in with TSP" on the map-first finder (AccountForms). TSP sign-in isn't connected yet: the form signs in to
    // a TESDA-TRACK account, and says so.
    tsp: {
      name: 'TESDA Skills Passport',
      heading: 'Sign in with TSP',
      lead: 'Use your TSP account to save centers and pick up where you left off.',
      // notConnected:
      //   'TSP sign-in isn’t connected yet. A TESDA-TRACK account stands in for your TSP account.',
      signIn: 'Sign in with TSP',
      // The mock TSP (docs/tsp-mock.md): synthetic accounts sign in through the real TSP sign-in path.
      username: 'TSP email',
      usernamePlaceholder: 'you@example.com',
      missingUsername: 'Enter your TSP email.',
      testAccounts:
        'This site uses TSP test accounts. Sign in with one of the accounts given to your team.',
      expired: 'That sign-in ran out of time. Please sign in again.',
      unavailable: 'TSP sign-in is unavailable right now. Please try again shortly.',
      declined: 'Nothing was saved. You can keep using TESDA-TRACK without signing in.',
      // Sign-in couldn't be reached (US-0002 AC6): try again, or carry on without signing in.
      retry: 'Retry',
      continueAsGuest: 'Continue as guest',
    },
    signInForm: {
      heading: 'Sign in',
      lead: 'Sign in to save your progress and pick up where you left off.',
      email: 'Email',
      emailPlaceholder: 'you@example.com',
      password: 'Password',
      passwordPlaceholder: 'Enter your password',
      submit: 'Sign in',
      pending: 'Signing you in…',
      missingEmail: 'Enter your email address.',
      missingPassword: 'Enter your password.',
      toRegister: 'New here? Create an account',
    },
    registerForm: {
      heading: 'Create an account',
      fullName: 'Full name',
      email: 'Email',
      emailPlaceholder: 'you@example.com',
      password: 'Password',
      passwordHelp: 'At least 10 characters.',
      privacyHeading: 'Privacy notice',
      privacyNotice:
        'TESDA-TRACK keeps your name, email, goals, recommendations, readiness checks and certifications so you ' +
        'can follow your progress. They are used only to run this pilot and are never sold. You can download or ' +
        'permanently delete your data from your account menu at any time.',
      privacyLink: 'Read the full privacy policy (opens in a new tab)',
      consent: 'I agree to the privacy notice',
      submit: 'Create account',
      pending: 'Creating your account…',
      missingName: 'Enter your name.',
      invalidEmail: 'Enter a valid email address.',
      shortPassword: 'Use at least 10 characters.',
      longPassword: 'Use 128 characters or fewer.',
      consentRequired: 'Agree to the privacy notice to create your account.',
      // The account was made, but signing in straight after failed.
      createdNotSignedIn: 'Your account was created. Sign in to continue.',
      toSignIn: 'Already have an account? Sign in',
    },
    menu: {
      // Read before the learner's name on the menu button: "Your account: Maria Santos".
      label: 'Your account',
      // The same, on the app's top bar (the sidebar has its own): "Account: Maria Santos".
      topLabel: 'Account',
      topSignIn: 'Sign in to your account',
      admin: 'Administrator',
      learner: 'Learner account',
      signOut: 'Sign out',
      signingOut: 'Signing you out…',
      settings: 'Settings',
      profile: 'My Profile',
      closeSettings: 'Close settings',
      appearance: 'Appearance',
      // The Streamlit panel's "Your data & privacy" expander.
      data: {
        heading: 'Your data & privacy',
        body: 'Download everything TESDA-TRACK stores about you.',
      },
      download: 'Download my data (JSON)',
      delete: 'Delete my account',
    },
    profile: {
      heading: 'Profile',
      view: 'View profile',
      sections: {
        label: 'Profile sections',
        overview: 'Overview',
        activity: 'Activity',
        records: 'Goals & certificates',
        applications: 'Applications',
      },
      details: 'Account details',
      fullName: 'Full name',
      email: 'Email address',
      role: 'Account role',
      joined: 'Member since',
      roleName: (role: string) =>
        role === 'admin'
          ? 'Administrator'
          : role
              .split(/[_\s-]+/)
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' '),
      journey: {
        heading: 'Continue your journey',
        body: 'Continue your qualifications, pathways, readiness checks and recommendations.',
        action: 'View my progress',
      },
      privacy: {
        heading: 'Your privacy matters',
        body: 'Learn how TESDA-TRACK uses and protects your account information.',
      },
      gate: {
        heading: 'Your profile starts with an account',
        body: 'Sign in to view your account details and keep your learning journey with you.',
        action: 'Sign in or create an account',
      },
    },
    // A part of the account's code couldn't be downloaded (offline, or a new release replaced the old files).
    // Try again reloads the app, as on a page that failed to load.
    unavailable: {
      signIn: "We can't open sign-in right now. Check your connection, then try again.",
      menu: "We can't open your account menu right now. Check your connection, then try again.",
      retry: 'Try again',
    },
    exportFileName: 'tesda-track-my-data.json',
    downloading: 'Preparing your data…',
    downloaded: 'Your data was downloaded as tesda-track-my-data.json.',
    deleteDialog: {
      heading: 'Delete my account',
      body: "This can't be undone. If you want a copy of your data, download it first.",
      confirm: 'I understand this permanently deletes my account and saved records.',
      cancel: 'Cancel',
      submit: 'Delete my account',
      pending: 'Deleting your account…',
    },
    deleted: 'Your account and saved records were deleted.',
    dismiss: 'Dismiss',
    // My Progress, signed out.
    progress: {
      heading: 'Your journey deserves a place to grow',
      body: 'Sign in to save your recommendations and readiness checks and see your progress here.',
      action: 'Sign in or create an account',
    },
    // Reports, for anyone but an administrator.
    reports: {
      heading: 'Reports are not available',
      body: 'Reports are only available to administrator and analyst accounts.',
      signedOut:
        'Reports are only available to administrator and analyst accounts. Sign in with one to see them.',
      action: 'Sign in',
    },
  },
  // The privacy notice on a first visit and the privacy policy at /privacy (RA 10173). They describe what the API
  // and the app keep (backend/tesda_track/models, and the browser keys in lib/storage.ts and the feature stores):
  // change them together. A changed policy gets a new PRIVACY_NOTICE_VERSION in features/privacy/notice.ts.
  privacy: {
    link: 'Privacy policy',
    placeholder: 'Placeholder — pending legal approval.',
    notice: {
      title: 'Your privacy on TESDA Track',
      lead: 'TESDA Track is a pilot, and it collects some data to work. In short:',
      // Also the policy's summary.
      points: [
        'Find my pathway sends your goal and answers to our server to find your matches. Without an account they stay in this browser tab, and our server keeps only a coded fingerprint of your goal and daily counts. Your goal’s words are kept only if you tick a box to share them.',
        'You can use TESDA Track without an account. Signing in uses your TSP (TESDA Skill Passport) email and profile (skills, licenses and home area) to personalize suggestions. We keep your name, email and saved progress until you delete your account.',
        'Your location is used only if you allow it, rounded to about 100 m, to find centers near you.',
        'We never sell your data or use it for advertising. You can download it or delete your account at any time.',
      ],
      read: 'Read the privacy policy',
      accept: 'I understand',
      close: 'Close the privacy notice',
    },
    updated: 'Last updated 24 November 2026',
    summary: 'In short',
    contents: 'On this page',
    sections: [
      {
        id: 'who-we-are',
        heading: 'Who we are',
        paragraphs: [
          'TESDA Track (TESDA-TRACK) helps learners find TESDA qualifications, training programs and assessment centers that fit their goals. It is a pilot, run by the TESDA-TRACK pilot team on the pilot’s own server.',
          'We handle your personal information under the Data Privacy Act of 2012 (Republic Act No. 10173). This page explains what we collect and why, in plain words.',
        ],
      },
      {
        id: 'without-an-account',
        heading: 'When you use TESDA Track without an account',
        paragraphs: [
          'You can find a pathway, browse qualifications and look for training without signing up. When you do:',
        ],
        items: [
          {
            term: 'Your goal and answers',
            detail:
              'What you type in Find my pathway is sent to our server to find your matches. It isn’t saved with anything that identifies you. We keep a coded fingerprint of your goal, which can’t be turned back into your words, with the qualifications we showed and how they were ranked, so we can check that the ranking is fair and working.',
          },
          {
            term: 'Daily counts',
            detail:
              'How many goals were matched each day, and how many found no match. Only the totals are kept.',
          },
          {
            term: 'Your goal’s words, only if you share them',
            detail:
              'Signed in or not, after you rate the final pathway you can tick a box to share the words of your goal, with the qualification you say fits it. They’re kept apart from your answer, without your name, account or the time of day, so they can’t be found later to delete. The pilot team reads them, takes out anything personal (or deletes them), and uses them to test and train the matching model. Don’t put your name or contact details in a goal you share.',
          },
          {
            term: 'Feedback on individual suggestions',
            detail:
              'We keep the qualification or center shown, your rating or report reason, and an anonymous receipt to prevent repeats in this tab. The assigned AI reviewer sees your report. It includes your goal only if you choose to share it. Leave this unchecked if your goal includes personal information.',
          },
          {
            term: 'Your location, only if you allow it',
            detail:
              'Your browser asks you first. The app rounds your location to about 100 m and uses it to sort centers by distance and to get directions. Where a location is kept with a ranking record, it is rounded to about 11 km, too rough to find a person.',
          },
          {
            term: 'Skills Explorer searches',
            detail:
              'We pick out the skill and role words from what you type and send only those to Skills Bridge. Your sentence, name, email and account are not sent.',
          },
          {
            term: 'Your network address',
            detail:
              'Like every website, our server sees your device’s IP address. It is used, in memory only, to limit how many requests one device can make each minute. Our server’s logs may record it with the time and the address of the page asked for, but never what you type: goals and searches never go into web addresses, and locations are removed from the logs.',
          },
        ],
      },
      {
        id: 'with-an-account',
        heading: 'When you create an account',
        paragraphs: [
          'An account lets you save your progress. You create one only after agreeing to the privacy notice, and we then keep:',
        ],
        items: [
          {
            term: 'Account details',
            detail:
              'Your full name, email address and password. The password is stored only as a one-way code that no one, including us, can read. We also record when you agreed to the privacy notice, and to protect your account we count failed sign-ins and may lock it for a short while.',
          },
          {
            term: 'Goals and recommendations',
            detail:
              'The goals you set (with a target qualification and date, if you choose them), the goal you typed in Find my pathway, your answers to its questions, and the matches and pathway we suggested.',
          },
          {
            term: 'Readiness checks',
            detail:
              'How you rated yourself on each competency, with the score and level the check gave you.',
          },
          {
            term: 'Certifications',
            detail:
              'The certifications you add: title, certificate number, issuing body and dates, and whether they have been verified.',
          },
          {
            term: 'Assessment applications',
            detail:
              'The assessment schedules you apply for, the status of each application, its result and any note from the reviewer.',
          },
          {
            term: 'Pathway progress',
            detail: 'The pathways you follow and the steps you have started or finished.',
          },
          {
            term: 'A sign-in cookie',
            detail:
              'One cookie, tesda_session, keeps you signed in. The page’s scripts can’t read it, other websites never receive it, and it ends when you sign out or after a set time (8 hours by default).',
          },
        ],
      },
      {
        id: 'in-your-browser',
        heading: 'What stays in your browser',
        paragraphs: ['Some things are kept only on your device, where our server never sees them:'],
        items: [
          {
            term: 'Until you close the tab',
            detail:
              'Your work in Find my pathway (your goal and answers) and the centers you saved in Training & Assessment.',
          },
          {
            term: 'On this device, until you clear your browser data',
            detail:
              'Your theme, the map style you picked, whether the map and filters are shown, that you have seen the privacy notice, and a random marker that tells the app you may be signed in. The marker says nothing about who you are.',
          },
        ],
        after:
          'We don’t use advertising or analytics cookies, and no page has tracking or advertising scripts.',
      },
      {
        id: 'how-we-use-it',
        heading: 'How we use your data',
        items: [
          'To suggest qualifications, training programs, assessment centers and pathways that fit your goal.',
          'To save your progress and show it in My Progress.',
          'To pass your assessment applications to the people who review them.',
          'To produce pilot reports for administrators. Reports show counts and averages only, never individual learners.',
          'To keep TESDA Track secure and working, and to check that its matches are fair and useful.',
          'To test and improve the matching model with the goals learners chose to share.',
        ],
        after:
          'Matching runs on our own server: your goal is not sent to an outside AI service. A goal you choose to share may be used to train the matching model on Google Colab once the pilot team has reviewed it. Matches and readiness levels are guidance only. They don’t decide anything about you, and they don’t replace an official TESDA competency assessment. We never sell your data or use it for advertising.',
      },
      {
        id: 'who-sees-it',
        heading: 'Who can see or receive your data',
        items: [
          {
            term: 'You',
            detail: 'You can see everything kept in your account, and download it.',
          },
          {
            term: 'Pilot administrators',
            detail:
              'They review assessment applications, which show your name and email with the schedule you chose, and record the results. The reports they see hold counts and averages only. The pilot team also reads the goals learners chose to share, to review them.',
          },
          {
            term: 'Google Colab',
            detail:
              'Only goals learners chose to share, once the pilot team has reviewed them and taken out anything personal, are uploaded to Google Colab to train the matching model. Nothing else about you is.',
          },
          {
            term: 'Skills Bridge',
            detail:
              'Receives only the skill and role words from your Skills Explorer searches. Its answers are kept for up to an hour, so the same search isn’t sent twice.',
          },
          {
            term: 'Directions and maps',
            detail:
              'For directions, our server sends a route’s start and end points to a routing service built on OpenStreetMap. Found routes are kept for up to an hour, under a code that can’t be searched by place. Map images come from OpenStreetMap, CARTO or MapTiler, which see your network address and the part of the map you view. Google Maps opens only if you choose it, with the center’s location.',
          },
          {
            term: 'Authorities',
            detail: 'Only when the law requires us to share it.',
          },
        ],
      },
      {
        id: 'how-long',
        heading: 'How long we keep it',
        items: [
          {
            term: 'Your account',
            detail:
              'Until you delete it. Deleting your account removes it and everything saved in it at once: goals, recommendations, readiness checks, certifications, applications and progress.',
          },
          {
            term: 'Records not linked to you',
            detail:
              'Goal fingerprints, ranking records and daily counts are kept for the pilot’s evaluation. Ranking records from an account you delete stay, but no longer point to you.',
          },
          {
            term: 'Shared goals',
            detail:
              'On our server only until the pilot team reviews them. Reviewed goals are then kept apart from everything else, for the pilot’s evaluation; ones the team rejects are deleted.',
          },
          {
            term: 'Short-lived copies',
            detail:
              'Routes and Skills Bridge answers for up to an hour, and your browser’s copies as described above.',
          },
        ],
      },
      {
        id: 'your-rights',
        heading: 'Your rights',
        paragraphs: ['Under the Data Privacy Act, you have the right to:'],
        items: [
          {
            term: 'Be informed',
            detail:
              'This page, and the notice you saw on your first visit, tell you what we collect and why.',
          },
          {
            term: 'Access your data and take it with you',
            detail:
              'Choose Download my data in your account menu to get everything we keep about you as a file (JSON).',
          },
          {
            term: 'Correct it',
            detail:
              'Keep your goals and certifications up to date in My Progress, or ask us to fix anything else that is wrong.',
          },
          {
            term: 'Erase it and withdraw your consent',
            detail: 'Choose Delete my account in your account menu. This can’t be undone.',
          },
          {
            term: 'Object and complain',
            detail:
              'Tell us if you object to how we use your data. You can also complain to the National Privacy Commission.',
          },
        ],
      },
      {
        id: 'how-we-protect-it',
        heading: 'How we protect it',
        items: [
          'TESDA Track runs on the pilot’s own server, and its pages and data travel over encrypted connections (HTTPS).',
          'Passwords are stored as one-way codes, and the sign-in cookie can’t be read by scripts or sent to other sites.',
          'Only administrators can see other learners’ assessment applications.',
          'Your location is rounded before it is used, and what you type is kept out of web addresses and logs.',
        ],
      },
      {
        id: 'questions-and-changes',
        heading: 'Questions and changes',
        paragraphs: [
          'For a question about your data, or a request you can’t make in the app, contact the TESDA-TRACK pilot team.',
          'If we change what we collect or how we use it, we will update this page and its date, and show you the privacy notice again.',
        ],
      },
    ],
    // The last line of the policy, with its link.
    complaint: {
      before: 'To make a complaint, contact the ',
      link: 'National Privacy Commission',
      after: '.',
      href: 'https://privacy.gov.ph',
    },
  },
  // Signing in from TESDA Skill Passport's WebView (features/tsp/useTspSignIn.ts).
  tspSignIn: {
    consent: {
      heading: 'Save your Skill Passport details in TESDA-TRACK?',
      greeting: (name: string) => `You're signed in to TESDA Skill Passport as ${name}.`,
      lead: 'TESDA-TRACK can keep these details from your Skill Passport, to recommend qualifications and training near you and to remember your progress:',
      keeps: {
        skills: 'Your skills',
        experience: 'Your work experience',
        education: 'Your education',
        qualifications: 'Your qualifications',
        certificates: 'Your certificates, trainings and assessments',
        location: 'Your town or city, province, region and country',
      },
      // Always kept: it's how the account stays linked to the learner's Skill Passport.
      always: 'Your name, your ULI, and a link to your Skill Passport account',
      privacy: "We don't keep your phone number, email, birth date, sex or street address.",
      accept: 'Agree and continue',
      decline: 'Not now',
    },
    notice: {
      message: "You're using TESDA-TRACK without signing in.",
      preparing: 'Preparing your session…',
      blocked:
        "We couldn't end the previous session. Check your connection and reopen TESDA-TRACK, or try again.",
      retry: 'Sign in again',
    },
    // The line on the entry page while TSP signs the learner in (features/tsp/TspPassportStatus.tsx).
    passport: {
      heading: 'From your Skill Passport',
      // US-0003 AC4: a quiet tag that the profile is synthetic, for the December 2 demo.
      sample: 'Sample TSP data',
      connecting: 'Connecting to your Skill Passport…',
      loading: 'Getting your Skill Passport details…',
      connected: 'Skill Passport connected',
      unavailable: "Skill Passport connected. We couldn't load your details.",
      details: 'See details',
      sections: {
        skills: 'Skills',
        experience: 'Experience',
        education: 'Education',
        qualifications: 'Qualifications',
        credentials: 'Certificates and trainings',
      },
      none: 'None yet',
      used: 'We add your skills to your search to match you better.',
    },
  },
  // Qualifications suggested from the TSP profile alone, on the webview's entry page
  // (features/tsp/TspSuggestions.tsx). Nothing here is a match for a goal: the learner hasn't given one yet.
  tspSuggestions: {
    heading: 'Suggested for you',
    // The folded section's one line: how many suggestions are behind it.
    count: (n: number) =>
      `${figure(n)} ${n === 1 ? 'qualification' : 'qualifications'} based on your TSP profile`,
    loading: 'Looking at your TSP profile…',
    failed: "We couldn't load suggestions. You can still type your goal below.",
    retry: 'Try again',
    basis: 'Why these',
    choose: 'See my pathway',
    centers: 'Find centers',
    // Shown when the profile has skills but nothing in the catalog is close to them.
    none: 'Nothing close to your skills yet. Type the job you want below.',
  },
  centerRecommendations: {
    open: 'Qualification recommendations',
    heading: 'Find a qualification for your goal',
    intro:
      'Describe your goal or skills, review the evidence, then compare training and assessment centers.',
    goal: 'Your goal or skills',
    placeholder: 'For example: I repair computers and want related work',
    match: 'Find qualifications',
    matching: 'Matching your goal…',
    area: 'Evidence area',
    allAreas: 'National and observed areas',
    areaHelp:
      'Evidence retains its published geography; selecting a region does not establish municipal demand. Center filters below separately control which sites are shown.',
    emptyGoal: 'Describe your goal or skills first.',
    noMatch:
      'No relevant qualification was found. Try a specific job or skill, or explore the area evidence below.',
    matched: 'Qualifications for your goal',
    choose: 'Compare centers',
    selected: 'Selected qualification',
    semantic: 'Semantic matching and catalog rules',
    rules: 'Catalog matching',
    demandLinked: 'Demand-linked pathway',
    matchLimit:
      'These matches explain alignment with your input; they do not establish eligibility or guarantee employment.',
    areaHeading: 'Explore other qualifications by area',
    areaIntro:
      'Reviewed occupation links, listed by qualification name. Posting observations and forecasts describe different evidence.',
    areaLoading: 'Loading area evidence…',
    areaEmpty:
      'No reviewed evidence is available for this area. This does not establish that demand is absent.',
    noPosting: 'Posting count unknown',
    postingCount: (count: number) => `${count} observed posting${count === 1 ? '' : 's'}`,
    snapshots: (dates: string) => `Observed: ${dates}`,
    nationalContext: 'National forecast context',
    areaContext: 'Evidence for the selected area',
    countsNote:
      'Postings count records, not workers. Counts for different qualifications can overlap.',
    previous: 'Previous qualifications',
    next: 'More qualifications',
    evidence: 'Demand and supply evidence',
    retry: 'Try again',
    accessHeading: 'Compare road access',
    accessIntro:
      'Compare modeled travel times from your shared approximate location. Service verification and eligibility are checked separately.',
    accessQualification: 'Select one qualification to compare road access.',
    accessOrigin:
      'Share your approximate location to compare road access. Searched areas are browsing references.',
    shareLocation: 'Use my approximate location',
    accessMode: 'Road travel mode',
    accessBudget: 'Preferred one-way time',
    minutes: (minutes: number) => `${minutes} minutes`,
    compareAccess: 'Compare travel times',
    comparingAccess: 'Comparing road access…',
    accessExpired: 'This travel comparison expired. Compare again to refresh the results.',
    checked: (when: string) => `Travel comparison checked: ${when}`,
    accessDisabled:
      'Road routing is unavailable. You can still browse centers and check directions with the provider.',
    accessNoCenters: 'No matching sites are available to compare with these filters.',
    accessScope: (count: number, total: number) =>
      `Compares ${count} of ${total} matching sites, including the selected site. Other sites remain in the map and listings.`,
    accessLimit:
      'Modeled road times exclude traffic, public transport schedules and confirmation of the final entrance connection.',
    withinBudget: 'Within your preferred time',
    outsideBudget: 'Over your preferred time',
    showCenter: 'Show center',
    missingCoordinates: 'Center location needs confirmation',
    unsupportedMode: 'This routing service does not support the selected mode',
    noRoute: 'No route found in the road network',
    routerUnavailable: 'Routing is temporarily unavailable',
    routeBusy: 'The routing service is busy; try again shortly',
    routingDisabled: 'Road routing is disabled',
    invalidSite: 'This site could not be compared for the selected qualification',
  },
  // The map-first center finder demo at /explore (markdowns/TESDA-TRACK-Location-First-Implementation-Plan.md).
  // Wording follows the plan's Task 12; it is for the Product Owner to approve.
  explore: {
    // US-0017 AC8: while TESDA's approval of its lists is pending, the demo shows labelled sample centers.
    sampleCenters: 'Sample data',
    panel: {
      collapse: 'Show less',
      closeSheet: 'Close map panel',
    },
    // QA: US-0014 AC3. The center type is the Training/Assessment chips; the place is the box above.
    filters: {
      label: 'Filter centers',
      region: 'Region',
      allRegions: 'All regions',
      province: 'Province',
      allProvinces: 'All provinces',
      // Training centers with a scholarship open: the switch narrows the list, the map and the ranking.
      scholarship: 'Scholarships',
      scholarshipHelp:
        'Applies to training centers. A scholarship listed isn’t a guaranteed award.',
      shown: (n: number) => (n === 1 ? '1 center shown' : `${n} centers shown`),
      // With a place: the map keeps farther centers for context, so this says what the number counts.
      inRange: (km: number, n: number) => `Centers within ${km} km: ${n}`,
      clearAll: 'Clear all',
      // The map's button that opens location, radius, region and scholarship together.
      button: 'Filters',
      buttonActive: (n: number) => `Filters, ${n} on`,
      heading: 'Filters',
      close: 'Close filters',
      scholarshipInfo: 'About scholarships',
    },
    search: {
      label: 'What can you do?',
      placeholder: 'Type what you can do',
      submit: 'Search',
      clear: 'Clear search',
      hint: 'Type in Filipino or English, for example “Marunong ako magluto” or “I can weld”.',
      searching: 'Finding qualifications that fit…',
    },
    chips: {
      label: 'Show on the map',
      training: 'Training centers',
      assessment: 'Assessment centers',
      demand: 'In demand jobs',
    },
    // The search's matched qualifications under the search box, and the short explanation of the one selected.
    matched: {
      label: 'Matched qualifications',
      labelOne: 'Matched qualification',
      hint: 'Tap one to see what it’s about',
      // The badge on the search's highest scoring match.
      best: 'Best match',
      hours: (hours: number) => `${hours} hrs of training`,
      hoursRange: (min: number, max: number) => `${min}–${max} hrs of training`,
      near: (count: number) => `${count} centers near you`,
      nearOne: '1 center near you',
      none: 'Details not listed yet',
      // The server's next step for the learner, from their Skill Passport.
      step: {
        held: 'You’re already certified',
        renew: 'Renew your certificate',
        assessment: 'You may be ready for assessment',
        gap_training: 'Short training first, then assessment',
        training: 'Full training needed',
      },
    },
    locationPrompt: {
      title: 'Open Location?',
      body: 'Allow your approximate location to see the nearest centers first. It is rounded to about 100 m and never saved. You can change this any time.',
      yes: 'Yes, open it',
      no: 'Not now',
      close: 'Close',
    },
    // US-0004: what the signed-in learner's Skill Passport says, at the top of the panel.
    tspProfile: {
      heading: 'From your TSP profile',
      // US-0003 AC4: a quiet tag that the profile is synthetic, for the December 2 demo.
      sample: 'Sample TSP data',
      skills: 'Skills',
      licenses: 'Licenses',
      homeArea: 'Home area',
      none: 'None listed',
      loading: 'Loading your TSP profile…',
      failed: 'We couldn’t load your TSP profile. Type a city or province below to continue.',
      mayBeReady: 'You may be ready for assessment',
      readinessEvidence: (qualification: string, evidence: string) =>
        `For ${qualification}, your TSP profile lists ${evidence}. The assessment center confirms what you need to bring.`,
      // The next step from the CORE units on the learner's certificates (GET /auth/tsp/fit).
      nextStep: {
        title: {
          assess: 'You may be ready for assessment',
          renew: 'Renew your certificate',
          gap: 'Train for the units you’re missing',
        },
        units: (qualification: string, covered: number, total: number) =>
          `Your certificates show ${covered} of the ${total} core units of ${qualification}.`,
        missing: (units: string) => `Still to cover: ${units}.`,
        missingMore: (units: string, more: number) => `Still to cover: ${units}, and ${more} more.`,
        renew: (qualification: string) =>
          `Your ${qualification} certificate has expired. Take the assessment again to renew it.`,
        experience: (jobs: string, qualification: string) =>
          `Your work as ${jobs} counts: experienced workers can take the ${qualification} assessment without the training.`,
        licenses: (licenses: string) =>
          `Your TSP profile also lists ${licenses}. The assessment center confirms what you need to bring.`,
        coc: 'You can be assessed for a Certificate of Competency (COC) as you finish each group of units, then for the full NC.',
        expired:
          'Some of these units are on certificates that have expired. The assessment center confirms what counts.',
      },
    },
    location: {
      share: 'Share my location',
      locating: 'Finding your approximate location…',
      on: 'On · approximate, rounded to about 100 m and not saved.',
      off: 'Off. Nothing is shared until you turn this on.',
      place: 'Or type a city or province',
      placePlaceholder: 'For example: Manila, Cebu, Laguna',
      fromPlace: (place: string) => `Near ${place}`,
      fromPin: (place: string) => `Your pin near ${place}`,
      // A province in the suggestions: where its distances start.
      placeCapital: (capital: string) => `From ${capital}, the capital`,
      placeSuggestions: 'Places',
      placeCredit: 'Places from',
      // Under the status, for a typed place: its point is the place's center, which the learner can move.
      pinHint:
        'Distances start from the center of this place. Drag the pin on the map to be more exact.',
      pinMoved: 'Distances start from your pin. Drag it again to move it.',
      unpin: 'Reset pin',
      // US-0004: the Skill Passport's home area, used without asking.
      fromProfile: (place: string) => `Near ${place}, your home area in your TSP profile`,
      changeForVisit:
        'Typing a place changes it for this visit only. Your TSP profile is not changed.',
      notFound: 'We don’t know that place yet. Try a city, province or region.',
      // Under the place: how far the learner can go, 5 to 100 km.
      range: 'How far can you go?',
      rangeNeedsPlace: 'Share your location or type a place to measure from.',
      // The map's Filters popover: short status lines, with the details behind an (i).
      radius: 'Radius',
      onShort: 'On · approximate',
      offShort: 'Off',
      info: 'About your location',
      infoBody: [
        'Your location is rounded to about 100 m and never saved. Nothing is shared until you turn this on.',
        'A typed place measures from its center. Drag its pin on the map to be more exact.',
      ],
      infoProfile:
        'Typing a place changes it for this visit only. Your TSP profile is not changed.',
      errors: {
        denied:
          'Location is blocked in your browser. Type a city instead, or allow location and try again.',
        unavailable:
          'We couldn’t get your location. Check that Location Services is on for this browser in your device settings, then try again, or type a city instead.',
        unsupported: 'This browser can’t share a location. Type a city instead.',
        insecure:
          'Your browser shares a location only with secure (HTTPS) pages. Type a city instead.',
      },
    },
    nearby: {
      emptyHeading: 'See what is near you',
      emptyBody:
        'Turn on location sharing, or type a city, to see the nearest training and assessment centers.',
      eyebrow: (place: string) => `Near ${place}`,
      you: 'you',
      training: 'Nearest training centers',
      assessment: 'Nearest assessment centers',
      none: 'No center on the map yet.',
      offers: (count: number) => `${count} qualification${count === 1 ? '' : 's'}`,
      allCenters: (count: number) =>
        `${count} centers on the map. Search to see the ones that fit you.`,
    },
    results: {
      heading: 'Qualifications that fit what you wrote',
      // The loader after the learner answers "How far can you go?".
      updating: 'Finding centers within your distance…',
      tabs: {
        label: 'Show',
        all: 'All',
        assess: 'Assess',
        train: 'Train',
        demand: 'Demand',
        // The accessible name of a tab with its count shown as a badge.
        counted: (label: string, n: number) => `${label}, ${n}`,
      },
      certifyFirst: { heading: 'Get certified' },
      trainSecond: { heading: 'Or train first' },
      trainFirst: { heading: 'Train' },
      certifySecond: { heading: 'Or get certified' },
      strength: { strong: 'Strong match', good: 'Good match', weak: 'Weaker match' },
      // Under a weaker match's reason: the words only partly fit this qualification.
      weakWarning: 'This only partly fits what you wrote. Check the qualification before you go.',
      noCenter: 'No center lists this qualification yet.',
      // QA-2026-11-18-E (US-0014 AC5): no center anywhere lists it, so a wider range can't help.
      noCenterAnywhere: (name: string) =>
        `No center lists ${name} yet, anywhere. A wider range won’t help, so try one of these instead.`,
      noCenterRelated: (km: number) =>
        Number.isFinite(km)
          ? `A related qualification offered within ${km} km`
          : 'A related qualification offered at a center',
      noCenterSector: (sector: string) => `Browse other ${sector} qualifications`,
      noCenterAsk:
        'Ask the TESDA provincial or district office near you which providers plan to offer it.',
      noCenterPlace: 'Share your location or type a city to see a related qualification near you.',
      moreCenters: (n: number) => `${n} more`,
      fewerCenters: 'Show fewer',
      noneNear: (km: number, closest: number) =>
        `No center within ${km} km. The closest is ${closest} km away.`,
      // Beside "No center within …": back to "How far can you go?".
      changeRange: 'Change',
      changeRangeLabel: (km: number) =>
        Number.isFinite(km)
          ? `Change how far you can go (now ${km} km)`
          : 'Change how far you can go (now any distance)',
      range: {
        heading: 'How far can you go?',
        option: (km: number) => `${km} km`,
        // The three answers, each with its radius under it (the learner's own km under the one it falls in).
        near: 'Near me',
        farther: 'Travel farther',
        relocate: 'Relocate',
        nearHint: '10 km',
        fartherHint: '50 km',
        relocateHint: 'Any distance',
        // The learner's own distance, under the answers.
        custom: 'Or your own distance',
        customLabel: 'Your own distance, in kilometers',
        customApply: 'Set',
        customError: (min: number, max: number) => `Type a distance from ${min} to ${max} km.`,
        info: 'About these choices',
        infoBody: [
          'Near me shows centers within 10 km. Travel farther, within 50 km.',
          'Relocate shows every center, at any distance, and adds regions with more jobs for this skill.',
          'Type your own distance under the choices, here or under Filters on the map.',
        ],
      },
      // Under a qualification with no center in range: a related one that has a center in range.
      related: {
        heading: (km: number) =>
          Number.isFinite(km)
            ? `A related qualification within ${km} km`
            : 'A related qualification you can take',
      },
      scholarship: 'Scholarship open',
      // The Train group with the Scholarships filter on and no training center left for the matches.
      noScholarship:
        'No training center has an open scholarship for these qualifications. Turn off Scholarships to see every center.',
      // Under a center's name in the results: the matched qualification it lists.
      offers: {
        training: (name: string) => `Training for ${name}`,
        assessment: (name: string) => `Assessment for ${name}`,
      },
      chosen: 'You chose this qualification in the Qualifications Library.',
      needPlace: 'Share your location or type a city to see what is nearest.',
      noMatch:
        'We couldn’t find a clear match. Try describing something you can do, like “marunong ako magluto” or “I repair computers”.',
      failed: 'We couldn’t search right now. Check your connection, then try again.',
      retry: 'Try again',
      newSearch: 'New search',
    },
    trip: {
      km: (km: number) => `${km} km`,
      // The time is written as travelTime writes it: "25 min", "5 hr 30 min".
      minutes: (time: string) => `about ${time} by car`,
      byCar: 'By car',
    },
    // The ranked list beside the map: the best centers for the qualification in focus, each with its reason.
    // A region or province picked in the results that has no center for the qualification.
    place: {
      none: (qualification: string, place: string) =>
        `No center for ${qualification} is recorded in ${place} yet.`,
      demand: (count: number, sample: boolean) =>
        `Employers there want it: ${count.toLocaleString()} ${sample ? 'demand records (modelled)' : 'job posts'}.`,
      outside: (place: string) => `Nearest centers outside ${place}`,
      noneOutside: 'No center lists it anywhere yet.',
    },
    ranked: {
      heading: 'Recommended centers',
      for: (qualification: string) => `For ${qualification}, best first`,
      top: 'Recommended',
      // The (i) on the recommended center: why it comes first, in a few short lines.
      why: {
        label: 'Why it’s recommended',
        first: 'It comes first of the centers listed for you.',
        trip: (trip: string) => `Trip from you: ${trip}.`,
        scholarship: 'A scholarship is open here.',
        demand: (region: string) => `Jobs for this qualification are in demand in ${region}.`,
        ready: 'Your Skill Passport shows you may be ready for its assessment.',
        unconfirmed: 'Its service details still need confirming, so check with the center first.',
      },
      // The trip line: "6 km · about 20 min".
      km: (km: number) => `${km} km`,
      about: (time: string) => `about ${time}`,
      scholarship: 'Scholarship open',
      demand: 'In demand',
      ready: 'You may be ready',
      kinds: { training: 'Training', assessment: 'Assessment' },
      reasons: {
        nearest: 'The shortest trip from you',
        scholarship: 'A scholarship is open here, and the trip is about as short',
        demand: (region: string) =>
          `Jobs for this qualification are in demand in ${region}, and the trip is about as short`,
        inRange: (km: number) =>
          Number.isFinite(km) ? `Within your ${km} km range` : 'Open to any distance',
        outside: (km: number) => `Nearest, though outside your ${km} km range`,
        unconfirmed: 'Listed, but its service details still need confirming',
      },
      // An assessment center's reason line: "Near · 18 km · Open schedule with seats" (recommend.ts, rankCenters).
      assessment: {
        bands: {
          1: (km: number) => `Very near · ${km} km`,
          2: (km: number) => `Near · ${km} km`,
          3: (km: number) => `Within 60 km · ${km} km`,
          4: (km: number) => `Nearest available · ${km} km`,
        },
        schedule: {
          open: 'Open schedule with seats',
          later: 'Open schedule with seats, more than 60 days away',
          accredited: 'Accredited for it, no open schedule yet',
          full: 'Every open schedule is full',
          none: 'No open schedule',
        },
        verification: 'Verified and available',
        proximity: 'Close to you',
        demand: (region: string) => `Jobs for it are in demand in ${region}`,
        fee: 'Lower fee than others nearby',
      },
      score: (score: number) => `Score ${score}/100`,
      how: 'Centers rank by estimated travel time and distance. An open scholarship or high regional demand can favor a similar trip. Your location stays on your device.',
      howSignedIn:
        'Centers rank by estimated travel time and distance. An open scholarship or high regional demand can favor a similar trip. Your location stays on your device.',
      sample: 'Sample data',
      sampleNote: 'Travel times are estimated from straight-line distance, not measured routes.',
      none: 'No center offers this qualification yet.',
      needPlace: 'Share your location or type a city to see the centers ranked for you.',
    },
    // The card on an opened center, once its route has drawn: how good a pick it is and why (CenterVerdict).
    verdict: {
      label: 'How this center fits you',
      tiers: {
        best: 'Best pick',
        good: 'Great pick',
        fair: 'Good option',
        far: 'Not the best route',
      },
      lead: {
        best: 'We recommend this center!',
        good: 'This center is a great choice.',
        fair: 'This center is a good option.',
        far: 'This center can still work for you.',
      },
      trip: {
        nearest: {
          training: (trip: string) => `It’s the closest training center to you (${trip}).`,
          assessment: (trip: string) => `It’s the closest assessment center to you (${trip}).`,
        },
        inRange: (trip: string, km: number) => `It’s within your ${km} km range (${trip}).`,
        near: (trip: string) => `It’s ${trip} from you.`,
        outside: (trip: string, km: number) =>
          `It’s ${trip} away, past your ${km} km range, so the trip takes longer.`,
      },
      fits: (qualification: string) =>
        `It offers ${qualification}, which fits what you’re looking for.`,
      missing: (qualification: string) =>
        `It doesn’t list ${qualification} yet, so ask what it can offer you.`,
      demand: (region: string) => `Jobs for it are in demand in ${region}.`,
      scholarship: 'A scholarship is open here.',
      schedule: 'It has an open assessment schedule with seats.',
      ready: 'Your Skill Passport shows you may be ready for its assessment.',
      check: 'Check its details with the center before you go.',
      alternative: (name: string) => `For the best overall fit, also look at ${name}.`,
    },
    // "Jobs posted in <province>" in the results, when the nearest training is far (QA: jobs in the learner's province).
    provinceJobs: {
      heading: (province: string) => `Jobs posted in ${province}`,
      pay: (pay: string) => `Typically ${pay} a month`,
      linked: (name: string) => `Qualification: ${name}`,
      nearest: (center: string, trip: string) =>
        trip ? `Nearest center: ${center} · ${trip}` : `Nearest center: ${center}`,
      km: '{km} km',
      source: (date: string) => `Job postings on PhilJobNet, ${date}`,
      sourceUndated: 'Job postings on PhilJobNet',
      back: 'Back to results',
      close: 'Close',
      noCenters: 'No center lists this qualification yet.',
    },
    // The "Around you" card over the map's top right (a section of the results sheet on a phone).
    aroundYou: {
      label: 'Around you',
      close: 'Close Around you',
      pill: (place: string) => `Around you · ${place}`,
      nationwide: 'Top in demand · Philippines',
      near: (place: string) => `Near you · ${place}`,
      province: (place: string) => `In your province · ${place}`,
      topSkills: 'Top 3 skills',
      topQualifications: 'Top 3 qualifications',
      topJobs: 'Top 3 jobs',
      jobs: 'Jobs',
      qualifications: 'Qualifications',
      postings: 'Postings',
      postingCount: (count: number) => `${count.toLocaleString()} postings`,
      typicalPay: (pay: string) => `Typically ${pay} a month`,
      inDemand: 'Forecast: in demand',
      hardToFill: 'Forecast: hard to fill',
      basedOn: (date: string) => `Based on job postings, ${date}`,
      basedOnUndated: 'Based on job postings',
      // The "i" beside "Based on job postings": what the counts are, and a link to where they come from.
      postingsInfo: 'About these postings',
      postingsTotal: (postings: number, employers: number) =>
        `${postings.toLocaleString()} posting records from ${employers.toLocaleString()} employers in this area.`,
      postedBetween: (from: string, to: string) =>
        from === to ? `Posted ${from}.` : `Posted between ${from} and ${to}.`,
      snapshotOn: (dates: string) => `Snapshot: ${dates}.`,
      source: 'PhilJobNet',
      sourceLink: 'View postings on PhilJobNet',
      elsewhere: 'Your skills are in demand in…',
      provinces: 'Provinces',
      showProvince: (province: string) => `Show demand in ${province} on the map`,
      searchFor: (name: string) => `Find centers for ${name}`,
      hint: "Search your skills or sign in to see where else you're in demand.",
      empty: 'No job postings recorded here yet.',
      emptyProvince: (province: string) => `No job postings recorded in ${province} yet.`,
      emptyElsewhere: 'No other province has enough job postings for your skills yet.',
      loading: 'Loading what is in demand around you…',
      failed: 'What is in demand around you could not be loaded.',
      retry: 'Try again',
      // "More" under a list of the card: the same words as the center lists' (already translated).
      more: (n: number) => `${n} more`,
      fewer: 'Show fewer',
      // A skill, qualification or job pressed in the card opens its details (AroundYouDetail.tsx).
      details: {
        open: (name: string) => `See details for ${name}`,
        close: 'Close details',
        back: (name: string) => `Back to ${name}`,
        skillLead:
          'Employers ask for this skill. These TESDA qualifications teach it and certify it.',
        skillNone: 'No qualification in the catalog lists this skill yet.',
        teachIt: 'Qualifications that teach it',
        usedIn: 'Jobs that use it',
        postingsHere: 'Postings here',
        openScholarships: 'Open scholarships',
        trainingCenters: 'Training centers',
        centersListed: (n: number) => `Training centers: ${n}`,
        nearest: 'Nearest',
        nearestCenter: (km: string) => `Nearest center ${km}`,
        noCenterYet: 'No training center listed yet',
        centersLead: 'Nearest first. Choose one to see it on the map.',
        centersLeadNoPlace:
          'Share your location to see the nearest first. Choose one to see it on the map.',
        noCenters: 'No training center lists this qualification yet.',
        possibleJobs: 'Possible jobs',
        noJobs: 'The catalog lists no jobs for this qualification yet.',
        showAll: 'Show all its centers on the map',
        searchOnMap: 'Search for it on the map',
        loadingCenters: 'Loading training centers…',
        centersFailed: 'Training centers could not be loaded.',
        showCenter: (name: string) => `Show ${name} on the map`,
        hours: (n: number) => `${n} hours`,
        forJob: 'Qualifications for this job',
        whereToTrain: 'Where to train',
        whereLead: 'The nearest training centers for these qualifications.',
        skillsNeeded: 'Skills you will need',
        // The posting records behind the job's count: one row each, opening its own page.
        postingsBehind: (n: number) =>
          n === 1 ? 'The posting' : `The ${n.toLocaleString()} postings`,
        postingsLead: 'Newest first. Open one to see the full posting.',
        postingsLoading: 'Loading postings…',
        postingsFailed: 'The postings could not be loaded.',
        employerUnnamed: 'Employer not named',
        openPosting: (title: string, employer: string) =>
          `Open the ${title} posting at ${employer}`,
        noQualification:
          'No TESDA qualification is linked to this job title yet. Search the Career Map for a related one.',
      },
    },
    demand: {
      heading: 'Jobs and qualification demand',
      choose: 'Demand for',
      views: 'Demand views',
      modes: { jobs: 'Jobs by area', qualifications: 'Qualifications', supply: 'Supply & demand' },
      area: 'Region',
      autoArea: 'Use my selected location',
      allAreas: 'All recorded regions',
      qualification: 'Qualification',
      allJobs: 'All recorded jobs',
      locality: 'City or municipality',
      allLocalities: 'All recorded cities and municipalities',
      loading: 'Loading labor-market evidence…',
      failed: 'Labor-market information could not be loaded.',
      retry: 'Try again',
      snapshot: (dates: string) => `Snapshot: ${dates}.`,
      postingCount: (count: number) => `${count.toLocaleString()} postings`,
      employerCount: (count: number) => `${count.toLocaleString()} employers`,
      snapshotNote: 'Dated PhilJobNet records, not live openings or worker headcounts.',
      morePlaces: (count: number) => `+${count} more`,
      fewerPlaces: 'Show fewer',
      jobsIn: (place: string) => `Show jobs in ${place}`,
      clearFilters: 'Clear filters',
      source: 'Source: DOLE-BLE / PhilJobNet',
      qualificationNote:
        'Reviewed occupation links only. National forecasts retain their national coverage; they do not establish demand in a particular city.',
      qualificationTotal: (count: number) => `${count} qualifications with reviewed evidence`,
      about: 'About this data',
      noMappedPostings: 'No mapped posting records in this area.',
      postings: (count: number) => `${count.toLocaleString()} mapped posting records`,
      forecast: (label: string) => `Forecast support: ${label}`,
      seeSupply: 'Compare supply and demand',
      supplyNote:
        'Supply means recorded training and assessment services. Posting records and training seats have different units; no workforce shortage is calculated.',
      emptyJobs:
        'No posting records for this selection. Try all jobs or another area. Missing evidence does not mean low demand.',
      emptyQualifications:
        'No reviewed qualification links for this area yet. Try another region or all recorded regions.',
      previous: 'Previous',
      next: 'Next',
      page: (first: number, last: number, total: number) => `${first}–${last} of ${total}`,
      mapMarker: (name: string, count: number) =>
        `${name}: ${count.toLocaleString()} posting records (regional coverage)`,
      mapLabel: 'Regional demand heatmap',
      mapLegend: 'Recorded postings',
      mapFewer: 'Fewer postings',
      mapMore: 'More postings',
      mapScope: 'Deeper colors show more recorded postings in the region.',
      mapNoRecords: 'No posting records in this snapshot',
      mapBoundaryCredit: 'Boundaries: PSA / NAMRIA via OCHA · Faeldon',
      mapRegionEmpty: (name: string) => `${name}: no posting records in this snapshot`,
      mapBoundaryLoading: 'Loading regional boundaries…',
      mapBoundaryFailed:
        'Regional boundaries could not be loaded. You can still choose an area in the list.',
      // Ranked by the learner's Skill Passport (the server reads it; nothing is typed or sent from here).
      personal: {
        on: 'Picked for you from your Skill Passport',
        off: 'Showing everything, not ranked for you',
        turnOff: 'Show all instead',
        turnOn: 'Rank for me',
        note: 'Your skills, past jobs and certificates put the closest matches first. This is a starting point, not an assessment.',
        nothing:
          'Nothing in your Skill Passport points to these results yet, so they are in the usual order.',
        forYou: 'For you',
        via: (qualification: string) => `Linked to ${qualification}.`,
        reason: {
          skill: (terms: string) => `Based on your skill: ${terms}.`,
          experience: (terms: string) => `Since you have worked as ${terms}.`,
          unit: (terms: string, qualification: string | null) =>
            qualification
              ? `Builds on what you learned for ${qualification}: ${terms}.`
              : `Builds on what you learned: ${terms}.`,
          sector: (qualification: string, sector: string) =>
            `Same field as your ${qualification} (${sector}).`,
          held: (qualification: string) => `You already hold ${qualification}.`,
          renew: (qualification: string) =>
            `Your ${qualification} certificate has expired: renew it.`,
        },
      },
    },
    // One qualification's supply and demand: the card along the bottom of the map, the starred pins and the badges.
    outlook: {
      label: 'Supply and demand analysis',
      eyebrow: 'Supply & demand',
      qualification: 'Qualification analysed',
      hide: 'Hide analysis',
      show: 'Show analysis',
      loading: 'Reading the records for this qualification…',
      failed: 'The supply and demand analysis could not be loaded.',
      retry: 'Try again',
      // The strip's button: the full analysis opens in the panel beside the map, as a center does.
      open: 'See full analysis',
      // In place of the verdict when there is no area to judge: the counts across the country.
      nationwide: 'All regions',
      // The counts for the area, one icon each.
      stats: {
        postings: (n: number) => `posting${n === 1 ? '' : 's'}`,
        // Modelled demand (US-0018) is counted as records, never as postings.
        records: (n: number) => `record${n === 1 ? '' : 's'}`,
        training: 'training',
        assessment: 'assessment',
      },
      balance: {
        more_demand: 'Demand ahead of supply',
        balanced: 'Balanced',
        more_supply: 'Saturated',
        demand_only: 'Demand, no center here',
        supply_only: 'Centers, no postings here',
        no_records: 'No records yet',
      },
      limited: 'Rough signal',
      // The lead-in of each line of the analysis.
      points: {
        location: 'Your area',
        demand: 'Demand',
        supply: 'Supply',
        balance: 'Balance',
        relocation: 'Elsewhere',
      },
      // Card 3: how much the qualification is needed where the learner is, and where it's needed more.
      local: {
        heading: 'Demand in your area',
        // One highlighted line under the level: what it means for the learner, in plain words.
        meaning: {
          high: 'Employers here ask for this skill more than in most regions.',
          moderate: 'There is steady demand for this skill here.',
          low: 'Few employers here ask for this skill yet. See where it is needed more.',
        },
        // In place of the meaning where the area is also saturated: both are true, so both are said.
        crowded: {
          high: 'Employers here ask for this skill more than in most regions, but many centers here train for it too: expect competition.',
          moderate:
            'There is steady demand for this skill here, but many centers here train for it too: expect competition.',
        },
        from: { location: 'Your location', profile: 'Skill Passport' },
        levels: {
          high: 'High demand',
          moderate: 'Moderate demand',
          low: 'Low demand',
          none: 'Demand not available',
        },
        here: (region: string, postings: number) =>
          `${postings.toLocaleString()} record${postings === 1 ? '' : 's'} in ${region}`,
        rank: (rank: number, of: number) =>
          rank === 1 ? `Top of ${of} region${of === 1 ? '' : 's'}` : `#${rank} of ${of} regions`,
        higher: 'Needed more in',
        nearby: 'Nearby',
        elsewhere: 'Elsewhere',
        records: (postings: number) =>
          `${postings.toLocaleString()} record${postings === 1 ? '' : 's'}`,
        away: (km: number) => `${Math.round(km).toLocaleString()} km`,
        centers: (n: number) => `${n.toLocaleString()} center${n === 1 ? '' : 's'}`,
        show: (region: string) => `Show ${region} on the map`,
        top: 'Your region leads for this one.',
        noData: 'No posting records yet: missing data, not low demand.',
        noArea: 'Share your location or type a city to see local demand.',
      },
      // Card 5: the way out to TSP's job search, for the skill and area on screen.
      findJobs: {
        label: 'Find Jobs on TSP',
        // Read by screen readers: what it searches for, and that it opens TSP in a new tab.
        for: (skill: string | null, area: string | null) =>
          `Find Jobs on TSP${skill ? ` for ${skill}` : ''}${area ? ` in ${area}` : ''} (opens TESDA Skill Passport in a new tab)`,
        notReady: 'Link not set up yet',
      },
      // Card 4: other qualifications in demand where the learner is. Hidden when there is nothing to list.
      nearby: {
        heading: 'Also in demand skills near you',
        why: 'Why these skills?',
        whyText:
          'These skills have many job records in your region and fit what is in your Skill Passport. Tap one to see its demand and centers.',
        failed: 'Other qualifications in demand could not be loaded.',
        focus: (name: string) => `Look at ${name}`,
      },
      ai: 'AI summary',
      aiNote: 'Written by AI from the counts on this map.',
      numbers: 'Why',
      tag: 'Recommended',
      none: 'No center lists these qualifications yet.',
      needPlace: 'Share your location or type a city to get a recommended center.',
      // The analysis in the panel: the way from training to work, in three steps.
      journey: {
        heading: 'From training to work',
        step: (n: number) => `Step ${n}:`,
        train: 'Get trained',
        skills: 'Grow your skills',
        work: 'Land a job',
        starred: (n: number) =>
          n === 1
            ? '1 recommended center is starred in your results and on the map.'
            : `${n} recommended centers are starred in your results and on the map.`,
        see: 'See them in your results',
      },
      showDemand: 'Demand map',
      showCenters: 'All results',
      footnote:
        'A rough signal from dated records, not a forecast. Confirm with the center or TESDA.',
      // On the map.
      pin: (label: string) => `Recommended: ${label}`,
      mapLabel: 'Supply and demand map',
      mapMarker: (name: string, postings: number, centers: number, balance: string) =>
        `${name}: ${postings.toLocaleString()} posting record${postings === 1 ? '' : 's'}, ${centers.toLocaleString()} center${centers === 1 ? '' : 's'}. ${balance}.`,
      legend: {
        balance: 'Demand against supply',
        ahead: 'Demand ahead',
        balanced: 'Balanced',
        saturated: 'Saturated',
        oneSided: 'An outlined mark means one side has no records.',
        training: 'Training',
        assessment: 'Assessment',
        recommended: 'Recommended',
        more: 'About this map',
      },
    },
    card: {
      back: 'Back to results',
      assessment: 'Assessment center · Get certified',
      training: 'Training center · Train',
      leadsToNc: 'Leads to an NC',
      listedFor: 'Qualifications offered',
      matchesSearch: 'Matches your search',
      directions: 'Directions',
      route: 'Show route on the map',
      hideRoute: 'Hide route',
      call: 'Call',
      email: 'Email',
      website: 'Website',
      readiness: 'Check my readiness',
      readinessFor: (name: string) => `For ${name}`,
      contact: 'Contact',
      travel: 'Travel time',
      address: 'Address',
      // How easy the center is to reach (transport, landmarks). No source records it yet.
      reach: 'Ease of reach',
      notProvided: 'Not provided',
    },
    notes: {
      times: 'Travel times are estimated from straight-line distance, by car, without traffic.',
      automatic:
        'These results come from automatic matching. This is a suggestion: confirm with the center or your TESDA office.',
    },
    // The "i" buttons that hold the notes above instead of showing them as paragraphs (InfoPopover).
    info: {
      ranking: 'How ranking works',
      results: 'About these results',
      times: 'About travel times',
    },
    // The guided layout's chat dock: the tray's one line while docked.
    dock: {
      results: (query: string) => `Results for “${query}”`,
      around: (place: string) => `📍 ${place} · Around you`,
      aroundAnywhere: '📍 Share your location · Around you',
      here: 'Near you',
      center: (name: string, km: number | null) => (km === null ? name : `${name} · ${km} km`),
    },
    // The guided step between a search and the center list: TRACK's pick and three groups of cards, each saying why
    // (docs/superpowers/specs/2026-11-27-explore-guided-cards-design.md). Never "job posts" for modelled demand.
    guided: {
      best: '★ Best fit for you',
      pick: "TRACK's pick",
      seeCenters: 'See centers',
      near: {
        yes: (km: number, place: string) => `Near you · ${place}, ${km} km`,
        yesRelocate: (n: number) => `Centers recorded · ${n.toLocaleString()}`,
        noneRecorded: 'No center recorded for it yet',
        no: (range: number, km: number | null) =>
          km === null
            ? `Nothing within ${range} km`
            : `Nothing within ${range} km · nearest ${km} km`,
      },
      demand: {
        yes: (area: string, rank: number | null, of: number, sample: boolean) =>
          rank === null
            ? `In demand in ${area}${sample ? ' (modelled)' : ''}`
            : `In demand · ${area} ranks #${rank} of ${of}${sample ? ' (modelled)' : ''}`,
        no: (area: string) => `Not in demand in ${area}`,
        unknown: 'Demand not known here',
      },
      fit: {
        signedIn: 'Fits you · your Skill Passport',
        guest: "Matches what you're looking for",
        no: 'Not a strong match yet',
      },
      groups: {
        near: (q: string) => `${q} near you`,
        demand: (q: string) => `Where ${q} is in demand`,
        consider: (area: string) => `In demand in ${area}`,
        considerSub: 'You might consider',
      },
      widen: (km: number) => `Look up to ${km} km`,
      noPlace: 'Share your location or type a place to see centers near you',
      noneInRange: (range: number, km: number, town: string) =>
        `Nothing within ${range} km. The nearest is ${km} km away, in ${town}.`,
      nearCount: (n: number, range: number | null, km: number | null, min: number | null) =>
        `${n.toLocaleString()} ${n === 1 ? 'center' : 'centers'}` +
        (range === null ? '' : ` within ${range} km`) +
        (km === null ? '' : ` · nearest ${km} km`) +
        (min === null ? '' : ` (${min} min)`),
      goodNews: (home: string, of: number, q: string) =>
        `Good news: ${home} ranks #1 of ${of} for ${q}`,
      posts: (n: number) => `${n.toLocaleString()} job posts`,
      modelled: (n: number) => `${n.toLocaleString()} demand records (modelled)`,
      sites: (t: number, a: number) => `${t} training · ${a} assessment centers there`,
      about: (km: number) => `about ${km.toLocaleString()} km`,
      balance: {
        demand_only: 'Employers want it, but no center is recorded there',
        more_demand: 'More demand than centers there',
        more_supply: 'More centers than demand there',
        balanced: 'Demand and centers about even',
        supply_only: 'Centers there, few job records',
        no_records: 'Few records there',
      },
      outlookFailed: "Couldn't load where this is in demand.",
      considerFailed: "Couldn't load what else is in demand here.",
      more: 'Show more',
      loading: 'Loading…',
      ready: (n: number) => `Results: ${n} ${n === 1 ? 'group' : 'groups'}`,
      back: 'Back to suggestions',
      sourcesLabel: 'Where this comes from',
      sources: {
        near: 'TESDA center records. Distances in a straight line; times estimated.',
        posts: 'PhilJobNet posting records with a reviewed link.',
        modelled: 'Modelled demand based on ABDD planning, not job posts.',
      },
    },
    // A center opened from the skills list: photo, flag, then Overview and Qualifications.
    preview: {
      close: 'Close',
      flag: 'Raise a concern about this center',
      flagHint: 'Something wrong or out of date? Tell us and a reviewer will check it.',
      tabs: 'About this center',
      overview: 'Overview',
      qualifications: (count: number) => (count ? `Qualifications (${count})` : 'Qualifications'),
      information: 'Center information',
      travel: 'Travel time',
      noTravel: 'Share your location or type a place to see how far it is.',
      noQualifications: 'This center has no qualifications listed yet.',
    },
    // The classic panel's list after a search (2026-11-27 UI/UX layout): skills, view pills, then sections.
    skillList: {
      readAs: 'We read your search as these skills',
      // The skills fold to one row; this chip opens the rest, and closes them again.
      moreSkills: (count: number) => `+${count} more`,
      fewerSkills: 'Show less',
      fewerSkillsLabel: 'Show fewer skills',
      moreSkillsLabel: (count: number) => `Show ${count} more ${count === 1 ? 'skill' : 'skills'}`,
      views: 'Show',
      strength: { strong: 'Strong match', good: 'Good match', weak: 'Related' },
      // The top of the list: the one place in demand, the one training center and the one assessment center to go.
      best: {
        heading: 'Best for you',
        note: 'Highlighting the best option for you to decide.',
        demand: 'Most in demand',
        training: 'Best place to train',
        assessment: 'Best place to get assessed',
        // No place to measure from (US-0005 AC2): no center is called best, the learner is asked for a place.
        needPlace:
          'Share your location or type a city to see your best place to train and get assessed.',
        analysis: 'Analysis',
        close: 'Close the analysis',
        // The "i" beside a picked qualification: a short why, opened on hover, with the way into the Library.
        preview: {
          label: (name: string) => `Why ${name} fits you`,
          title: 'Why this fits you',
          skills: (skills: string, strength: string) =>
            `It matches your skills: ${skills}. A ${strength} for your search.`,
          words: (words: string, strength: string) =>
            `It covers what you searched for: “${words}”. A ${strength} for your search.`,
          reason: (reason: string, strength: string) => `${reason}. A ${strength} for your search.`,
          plain: (strength: string) => `A ${strength} for your search.`,
          train: (center: string) => `Nearest place to train: ${center}`,
          assess: (center: string) => `Nearest place to get assessed: ${center}`,
          jobs: (titles: string) => `Jobs it leads to: ${titles}.`,
          library: 'View in Qualification Library',
        },
        // The dialog behind the Analysis button: why each of the three cards was picked, from the same records.
        why: {
          title: 'Why these are best for you',
          intro: (name: string) =>
            `How each card was picked for ${name}, from the job posting records and the centers we have listed.`,
          reasons: 'Why this pick',
          records: (count: number) => `${count} job ${count === 1 ? 'record' : 'records'}`,
          rank: (rank: number, of: number) => `#${rank} of ${of} regions`,
          sitesHere: (training: number, assessment: number) =>
            `${training} training · ${assessment} assessment here`,
          homeGood: (place: string, name: string) =>
            `It’s your own area (${place}), and employers here are hiring for ${name}.`,
          homeWeak: (place: string) =>
            `Your area, ${place}, has few records for this, so we point to the region hiring most.`,
          noHome: 'We don’t know your area yet, so this is the region with the most records.',
          share: (percent: number, total: number, rank: number, of: number) =>
            `It holds ${percent}% of all ${total} posting records: #${rank} of ${of} regions.`,
          balance: {
            demand_only: 'Employers want it here, but no center is listed in the region yet.',
            more_demand: 'Demand is ahead of the centers here: less competition for the jobs.',
            more_supply: 'There are more centers than job records here.',
            balanced: 'Demand and centers here are about even.',
            supply_only: 'There are centers here, but few job records.',
            no_records: 'There are few records here yet.',
          },
          jobs: (titles: string) => `Most posted jobs here: ${titles}.`,
          modelled: 'These numbers are modelled demand, not actual job posts.',
          fits: (name: string, strength: string) =>
            `It offers ${name}: a ${strength} for your search.`,
          nextBest: (top: string) =>
            `Your top match, ${top}, has no center of this kind listed, so this is your next best match with one.`,
          nearest: (count: number, km: number) =>
            count === 1
              ? `It’s the only center of this kind listed for it, ${km} km from you.`
              : `It’s the nearest of ${count} centers of this kind listed for it, ${km} km from you.`,
          only: (count: number) =>
            count === 1
              ? 'It’s the only center of this kind listed for it.'
              : `One of ${count} centers of this kind listed for it.`,
          needPlace: 'Share your location or type a place to rank the centers by distance.',
          scholarship: 'A scholarship is open for this program now.',
          starts: (day: string) => `Next class starts ${day}.`,
          hours: (hours: number) => `The program runs about ${hours} hours.`,
          schedule: (day: string, seats: number) =>
            `Next open assessment: ${day}, ${seats} ${seats === 1 ? 'seat' : 'seats'} left.`,
          accredited:
            'Accredited to assess this qualification. Ask the center for the next schedule.',
          inDemand: (place: string) => `It’s in ${place}, the place most in demand.`,
          samePlace:
            'It’s the same place as your training center: train and get assessed in one trip.',
          starred: 'It’s also starred as recommended on the map.',
          done: 'See them on the map',
        },
      },
      training: {
        heading: 'Training centers',
        note: 'New to this, or want to improve? Train at a center. Scholarships may cover the fee.',
      },
      assessment: {
        heading: 'Assessment centers',
        note: 'Apply at an assessment center to test your skill and earn a National Certificate (NC).',
      },
      both: {
        heading: 'Both training and assessment centers',
        note: 'Learn the skills, then take your assessment at the same center.',
      },
      none: 'No center lists these qualifications yet.',
      trip: (km: number | null, town: string | null) =>
        [km === null ? null : `${km} km`, town].filter(Boolean).join(' · '),
      // A center in a qualification's ranked list (US-0011 AC1, AC2): its distance, travel time and town.
      about: (time: string) => `about ${time}`,
      moreCenters: (count: number) => `Show ${count} more ${count === 1 ? 'center' : 'centers'}`,
      fewerCenters: 'Show fewer centers',
      rankedLabel: (name: string) => `Centers for ${name}, nearest first`,
      work: {
        heading: 'Work: where your skills are in demand',
        note: 'Places hiring for jobs that match what you can do.',
        tsp: 'Based on your TSP credentials.',
        loading: 'Checking where these jobs are…',
        failed: 'Couldn’t load job demand right now.',
        empty: 'No job records for this yet.',
        low: (place: string) => `Near you (${place}): low demand`,
        lowBody: (jobs: string) =>
          `Few openings for ${jobs} here. These places are hiring instead.`,
        lowAlone: (jobs: string) => `Few openings for ${jobs} here.`,
        // No records for the area (US-0018 AC5, the PO's exact words, 23 Nov 2026): no level is guessed.
        none: (place: string) => `Near you (${place}): Demand not available`,
        noneBody:
          'No job records here yet: missing data, not low demand. These places have records:',
        noneAlone: 'No job records here yet: missing data, not low demand.',
        good: (place: string, level: string) => `Near you (${place}): ${level} demand`,
        goodBody: (jobs: string) => `Openings for ${jobs} here, and in these places too.`,
        level: { high: 'High demand', moderate: 'Some demand', low: 'Low demand' },
        levelWord: { high: 'high', moderate: 'some', low: 'low', none: 'no' },
        modelled: 'Modelled demand, not job posts.',
        open: (place: string) => `${place}: show on the map`,
        // US-0026: the cities named in an area's postings.
        cities: {
          label: (job: string, area: string) => `Cities hiring for ${job} in ${area}`,
          heading: (job: string) => `Cities hiring for ${job}`,
          postings: (n: number) => (n === 1 ? '1 posting' : `${n} postings`),
          pay: (pay: string) => `about ${pay} a month`,
          km: (km: number) => `${km} km`,
          more: (n: number) => `+${n} more`,
          source: (date: string) => `Job postings on PhilJobNet, ${date}`,
          sourceUndated: 'Job postings on PhilJobNet',
        },
        // Signed in: one qualification per Skill Passport skill, beyond what was searched.
        also: {
          heading: 'Based on your skills, you can also try',
          because: (skill: string) => `Because you can: ${skill}`,
          open: (name: string) => `${name}: see centers and demand`,
        },
      },
    },
  },
  theme: {
    // The accessible name of the System / Light / Dark switch.
    label: 'Theme',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
  dev: {
    tokens: {
      title: 'Design tokens',
      intro:
        'Every color token and icon in the theme on screen, then in light and dark side by side.',
      colors: 'Colors',
      icons: 'Icons',
      token: 'Token',
      current: 'On screen',
      light: 'Light',
      dark: 'Dark',
    },
  },
} as const
