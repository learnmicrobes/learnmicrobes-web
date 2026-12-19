import { PlanShortcut } from './components/PlanShortcut';
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faChevronRight,
  faFire,
  faPlay,
  faSearch,
  faTrophy
} from '@fortawesome/free-solid-svg-icons';
import { FEEDBACK_FORM_URL } from './config/forms';
import { socialLanding, trackEvent, trackReturnVisit } from './utils/analytics';
import { buildAuthRedirectPath } from './utils/authRedirect';
import { useAuth } from './context/AuthContext';
import { learnIndex, visualIndex } from './data/contentIndex.generated';
import SEO from './components/SEO/SEO';
import StudentTestimonials from './components/Testimonials/StudentTestimonials';
import SiteHeader from './components/Shell/SiteHeader';
import SiteFooter from './components/Shell/SiteFooter';
import { MobileBackButton } from './components/Shell/MobileNav';
import AppPhone from './components/Shell/AppPhone';
import { toolGroups, resolveRouteAlias } from './components/Shell/navigation';
import { bestSnippet } from './search/searchEngine';
import { quickSearch, useSearchIndex } from './search/useSiteSearch';
import Highlight from './search/Highlight';
import { searchKindLabels, type SearchDoc } from './search/searchTypes';
import { getDailyRotation, getDateDayNumber, getLocalDateStamp } from './data/dailyRotation';
import './App.css';
import './Home.css';
import { labRuns, runPath } from './data/labRun';

// The newest released episode, shown on the bench in the home hero.
const latestLabRun = labRuns[labRuns.length - 1];

const getDailyFeaturedBenchCard = () => {
  const dayNumber = getDateDayNumber(getLocalDateStamp());
  const featuredIndex = Math.abs(dayNumber + 3) % visualIndex.length;
  return visualIndex[featuredIndex] ?? visualIndex[0];
};

// Home task chooser (1.0 design). Accents are tool categories from the design
// system, not organism subjects, so they do not use the stain palette.
// The Add to Home Screen hint sleeps for 60 days after a dismissal rather than
// disappearing for good. The key is new on purpose: the old flag was permanent,
// so this is what brings the steps back for anyone already carrying it.
const HOME_SCREEN_HINT_KEY = 'learnmicrobes_home_screen_hint_dismissed_at';
const HOME_SCREEN_HINT_QUIET_MS = 60 * 24 * 60 * 60 * 1000;

// Ordered by how often this audience actually reaches for them: exam prep and
// recall first, the unknown-isolate workup last — it is the deepest tool here
// and the one students use least.
type HomeTask = {
  title: string;
  cta: string;
  path: string;
  /** Our own drawn artwork in public/home-tasks. */
  image: string;
};

const homeTasks: HomeTask[] = [
  {
    image: '/home-tasks/practice.webp',
    title: 'Practice by subject',
    cta: 'Open practice',
    path: '/practice'
  },
  {
    image: '/home-tasks/ascp-prep.svg',
    title: 'Prepare for M(ASCP)',
    cta: 'Open ASCP prep',
    path: '/ascp-microbiology-review'
  },
  {
    image: '/home-tasks/learn.webp',
    title: 'Learn the fundamentals',
    cta: 'Open the learn hub',
    path: '/learn'
  },
  {
    image: '/home-tasks/atlas.webp',
    title: 'Explore the Visual Atlas',
    cta: 'Open the atlas',
    path: '/visuals'
  },
  {
    image: '/home-tasks/bench-tests.webp',
    title: 'Interpret a lab test',
    cta: 'Open bench tests',
    path: '/biochemical-tests'
  },
  {
    image: '/home-tasks/unknown-isolate.webp',
    title: 'Work through an unknown',
    cta: 'Open the workup',
    path: '/unknown-isolate-workup'
  }
];

// Pulls in the Visual Atlas renderer, so it loads only when the featured card
// nears the viewport (see isFeaturedNear), never with the home shell itself.
const DailyPreview = lazy(() => import('./data/dailyQuestion').then(({ getDailyQuestion }) => ({
  default: function DailyPreview() {
    const daily = getDailyQuestion(getLocalDateStamp());
    return <>
      <p className="home-question">{daily.question.prompt}</p>
      <ol className="home-options" type="A">
        {daily.choices.map((choice, index) => <li key={index}>{choice}</li>)}
      </ol>
    </>;
  }
})));
const FeaturedBenchVisual = lazy(() => import('./components/Home/FeaturedBenchVisual'));

type HomeQuizProgress = { starter?: number; answered: number; streak: number; bestStreak: number };

// Reads the same keys StudyQuiz writes, without importing StudyQuiz (and with it
// the question bank) into the app shell.
const readHomeQuizProgress = (): HomeQuizProgress => {
  try {
    const raw = window.localStorage.getItem('learnmicrobes_study_quiz_state');
    const parsed = raw ? (JSON.parse(raw) as { answeredIds?: unknown }) : null;
    const answeredIds = parsed?.answeredIds;
    const answered = Array.isArray(answeredIds) ? answeredIds.length : 0;
    const readCount = (key: string) => {
      const value = Number(window.localStorage.getItem(key));
      return Number.isFinite(value) && value > 0 ? value : 0;
    };

    return {
      starter: JSON.parse(localStorage.getItem('lm.starter.v1') || '[]')?.length ?? 0,
      answered,
      streak: readCount('learnmicrobes_study_quiz_streak'),
      bestStreak: readCount('learnmicrobes_study_quiz_best_streak')
    };
  } catch (error) {
    return { answered: 0, streak: 0, bestStreak: 0 };
  }
};

export default function App() {
  const location = useLocation();
  const lastLanding = useRef('');
  useEffect(() => {
    trackReturnVisit();
    const landing = socialLanding(location.search);
    if (!landing || lastLanding.current === location.key) return;
    lastLanding.current = location.key;
    trackEvent('review_week_landing', landing);
  }, [location.key, location.search]);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  // Dismissing the Add to Home Screen hint used to hide it forever, so anyone who
  // tapped Dismiss once could never find the install steps again. It now goes
  // quiet for a while and comes back, and the new key means the people already
  // holding the old permanent flag see it once more.
  const [isHomeScreenHintDismissed, setIsHomeScreenHintDismissed] = useState(() => {
    const dismissedAt = Number(localStorage.getItem(HOME_SCREEN_HINT_KEY));
    return Number.isFinite(dismissedAt) && dismissedAt > 0
      && Date.now() - dismissedAt < HOME_SCREEN_HINT_QUIET_MS;
  });
  // The starter results already offer registration. Keep the floating prompt off quiz controls.
  const isStarterQuiz = location.pathname === '/study-quiz' && new URLSearchParams(location.search).get('starter') === '1';
  const [showDepthNudge, setShowDepthNudge] = useState(false);
  const [isNudgeDismissed, setIsNudgeDismissed] = useState(
    () => sessionStorage.getItem('lm_nudge_dismissed') === 'true'
  );

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) {
      return JSON.parse(saved);
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (user || isNudgeDismissed) {
      return;
    }

    const highIntentPaths = [
      '/visuals',
      '/study-quiz',
      '/practice',
      '/tools',
      '/gram-positive-roadmap',
      '/gram-negative-roadmap',
      '/obligate-anaerobe-roadmap',
      '/unknown-isolate-workup',
      '/biochemical-calculator',
      '/case-study-simulator',
      '/do-not-routine-culture',
      '/special-pathogens'
    ];
    const isHighIntentPath = highIntentPaths.some((path) => (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    ));

    if (!isHighIntentPath) {
      setShowDepthNudge(false);
      return;
    }

    const raw = sessionStorage.getItem('lm_page_count') ?? '0';
    const count = parseInt(raw, 10) + 1;
    sessionStorage.setItem('lm_page_count', String(count));

    if (count >= 6) {
      setShowDepthNudge(true);
    }
  }, [location.pathname, isNudgeDismissed, user]);

  const dismissHomeScreenHint = () => {
    localStorage.setItem(HOME_SCREEN_HINT_KEY, String(Date.now()));
    setIsHomeScreenHintDismissed(true);
  };

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 900);
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

  const activeTool = location.pathname.includes('biochemical-calculator')
    ? 'Biochemical Calculator'
    : location.pathname.includes('gram-positive-roadmap')
      ? 'Gram Positive Roadmap'
      : location.pathname.includes('gram-negative-roadmap')
        ? 'Gram Negative Roadmap'
        : location.pathname.includes('obligate-anaerobe-roadmap')
          ? 'Obligate Anaerobe Roadmap'
          : location.pathname.includes('biochemical-tests')
            ? 'Biochemical Tests'
            : location.pathname.includes('unknown-isolate-workup')
              ? 'Unknown Isolate Workup'
              : location.pathname.includes('special-pathogens')
                ? 'Special Pathogens'
                : location.pathname.includes('syndrome-diagnostic-path')
                  ? 'Syndrome Diagnostic Path'
                  : location.pathname.includes('do-not-routine-culture')
                    ? 'Do Not Routine Culture'
                    : location.pathname.includes('ascp-microbiology-review')
                      ? 'ASCP Microbiology Review'
                      : location.pathname.includes('case-study-simulator')
                        ? 'Case Study Simulator'
                      : location.pathname.includes('flashcards')
                        ? 'Flashcards'
                      : location.pathname.includes('practice')
                        ? 'Practice'
                      : location.pathname.includes('study-quiz')
                      ? 'Study Quiz'
                      : location.pathname.includes('certification-study-paths')
                        ? 'Certification Study Paths'
                        : location.pathname.includes('visuals')
                          ? 'Visual Atlas'
                          : location.pathname.includes('learn')
                            ? 'Learn'
                            : location.pathname.includes('guides')
                              ? 'Guides'
                              : location.pathname.includes('search')
                                ? 'Search'
                                : location.pathname.includes('account')
                                  ? 'Account'
                                  : location.pathname.includes('auth') || location.pathname.includes('login')
                                    ? 'Sign In'
                                    : location.pathname.includes('register')
                                      ? 'Create Account'
                                      : location.pathname.includes('about')
                                        ? 'About'
                                        : location.pathname.includes('mission')
                                          ? 'Mission'
                                          : location.pathname.includes('faq')
                                            ? 'FAQ'
                                            : location.pathname.includes('disclaimer')
                                              ? 'Disclaimer'
                                              : location.pathname.includes('terms')
                                                ? 'Terms of Use'
                                                : location.pathname.includes('privacy')
                                                  ? 'Privacy Policy'
                                                  : location.pathname.includes('refund-policy')
                                                    ? 'Refund Policy'
                                                    : null;

  const isHomeRoute = location.pathname === '/';

  const featuredBenchCard = useMemo(() => getDailyFeaturedBenchCard(), []);

  const [dashboardSearchQuery, setDashboardSearchQuery] = useState('');
  // The search index loads the first time someone uses the box, not with the page.
  const [homeSearchIntent, setHomeSearchIntent] = useState(false);
  const homeSearchIndex = useSearchIndex(homeSearchIntent);
  const [isDashboardSearchOpen, setIsDashboardSearchOpen] = useState(false);
  const [selectedDashboardSearchIndex, setSelectedDashboardSearchIndex] = useState(0);
  const dashboardSearchRef = useRef<HTMLDivElement | null>(null);
  // Date maths only — no question bank in the shell. See data/dailyRotation.ts.
  const todaysSubject = useMemo(() => getDailyRotation(getLocalDateStamp()).poolLabel, []);

  const dashboardSearch = useMemo(
    () => (homeSearchIndex ? quickSearch(homeSearchIndex, dashboardSearchQuery) : null),
    [homeSearchIndex, dashboardSearchQuery]
  );
  const dashboardSearchResults = dashboardSearch?.docs ?? [];

  const handleDashboardSearchSelect = (item: SearchDoc) => {
    trackEvent('search_used', {
      location: 'home_hero_search',
      result_title: item.title,
      result_path: item.path
    });
    setDashboardSearchQuery('');
    setIsDashboardSearchOpen(false);
    setSelectedDashboardSearchIndex(0);
    navigate(item.path);
  };

  const handleDashboardSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dashboardSearchResults.length) {
      // Nothing close enough to list: the search page can still suggest a way in.
      if (event.key === 'Enter' && dashboardSearchQuery.trim()) {
        event.preventDefault();
        navigate('/search', { state: { query: dashboardSearchQuery.trim() } });
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsDashboardSearchOpen(true);
      setSelectedDashboardSearchIndex((index) => Math.min(index + 1, dashboardSearchResults.length - 1));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsDashboardSearchOpen(true);
      setSelectedDashboardSearchIndex((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      handleDashboardSearchSelect(dashboardSearchResults[selectedDashboardSearchIndex] ?? dashboardSearchResults[0]);
      return;
    }

    if (event.key === 'Escape') {
      setIsDashboardSearchOpen(false);
    }
  };

  const openExternalForm = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleFeedbackClick = (locationName: string) => {
    trackEvent('feedback_clicked', {
      location: locationName,
      destination: FEEDBACK_FORM_URL
    });
    trackEvent('lead_form_viewed', {
      location: locationName,
      form_name: 'feedback_form'
    });
    openExternalForm(FEEDBACK_FORM_URL);
  };

  const handleCreateAccountClick = (locationName: string) => {
    trackEvent('signup_cta_clicked', {
      location: locationName,
      destination: '/register'
    });
    navigate('/register');
  };

  useEffect(() => {
    setSelectedDashboardSearchIndex(0);
  }, [dashboardSearchQuery]);

  useEffect(() => {
    if (selectedDashboardSearchIndex >= dashboardSearchResults.length) {
      setSelectedDashboardSearchIndex(0);
    }
  }, [dashboardSearchResults.length, selectedDashboardSearchIndex]);

  useEffect(() => {
    if (!isDashboardSearchOpen) {
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;

      if (target instanceof Node && !dashboardSearchRef.current?.contains(target)) {
        setIsDashboardSearchOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isDashboardSearchOpen]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const [homeQuizProgress, setHomeQuizProgress] = useState<HomeQuizProgress>(readHomeQuizProgress);

  // Refresh when returning home, so a quiz answered a minute ago shows up.
  useEffect(() => {
    if (isHomeRoute) {
      setHomeQuizProgress(readHomeQuizProgress());
    }
  }, [isHomeRoute]);

  const featuredCardRef = useRef<HTMLDivElement | null>(null);
  const [isFeaturedNear, setIsFeaturedNear] = useState(false);

  useEffect(() => {
    if (!isHomeRoute || isFeaturedNear) {
      return undefined;
    }

    const node = featuredCardRef.current;

    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsFeaturedNear(true);
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setIsFeaturedNear(true);
        observer.disconnect();
      }
    }, { rootMargin: '400px 0px' });

    observer.observe(node);

    return () => observer.disconnect();
  }, [isHomeRoute, isFeaturedNear]);

  const seoMetadata = useMemo(() => {
    // GitHub Pages can answer a directory route such as /learn at /learn/, so both spellings share one entry.
    // An alias such as /atlas resolves to /visuals here, so the title,
    // description, canonical and breadcrumb all describe the real page.
    const path = resolveRouteAlias(location.pathname.replace(/(.)\/+$/, '$1'));
    const baseTitle = 'Learn Microbes - Clinical Microbiology & ASCP Review';
    const baseDescription = 'Clinical microbiology study tools for MLS students, ASCP microbiology review, bench workflows, organism ID, biochemical tests, visual cards, and quiz practice.';
    const learnSlug = path.match(/^\/learn\/([^/]+)$/)?.[1];
    const visualSlug = path.match(/^\/visuals\/([^/]+)$/)?.[1];
    const learnTopic = learnSlug ? learnIndex.find((topic) => topic.slug === learnSlug) : undefined;
    const visualPage = visualSlug ? visualIndex.find((page) => page.slug === visualSlug) : undefined;

    const breadcrumb = (items: Array<{ name: string; path: string }>) => ({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `https://learnmicrobes.com${item.path}`
      }))
    });

    // Who wrote the page matters to an answer engine deciding whether to quote it,
    // and nothing on the site said so. These are the About page's own claims, no more:
    // the hospital is left unnamed there and is left unnamed here.
    const contentAuthor = {
      '@type': 'Person',
      name: 'Franz Escuzar, MLS(ASCPi)',
      jobTitle: 'Lead Medical Technologist',
      description:
        'Medical technologist with ten years at the clinical bench, now a lead technologist in a hospital microbiology reference laboratory, where he trains new technologists and students.',
      url: 'https://learnmicrobes.com/about#founder',
      sameAs: ['https://www.linkedin.com/in/franz-escuzar-mls-ascpi-352806180/']
    };

    const sitePublisher = {
      '@type': 'Organization',
      name: 'Learn Microbes',
      url: 'https://learnmicrobes.com/'
    };

    const studyAudience = {
      '@type': 'EducationalAudience',
      educationalRole: 'student',
      audienceType: 'Medical laboratory science students and ASCP certification reviewees'
    };

    if (learnTopic) {
      return {
        title: learnTopic.searchTitle ?? `${learnTopic.title} | Clinical Microbiology Review | Learn Microbes`,
        description:
          learnTopic.searchDescription ??
          `${learnTopic.summary} Learn this clinical microbiology topic for MLS coursework, ASCP review, and bench reference.`,
        canonicalPath: `/learn/${learnTopic.slug}`,
        ogType: 'article',
        structuredData: [
          breadcrumb([
            { name: 'Learn Microbes', path: '/' },
            { name: 'Learn', path: '/learn' },
            { name: learnTopic.title, path: `/learn/${learnTopic.slug}` }
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: learnTopic.title,
            description: learnTopic.summary,
            about: {
              '@type': 'DefinedTerm',
              name: learnTopic.title,
              description: learnTopic.summary,
              inDefinedTermSet: 'https://learnmicrobes.com/learn'
            },
            author: contentAuthor,
            publisher: sitePublisher,
            audience: studyAudience,
            educationalUse: 'Clinical microbiology study and ASCP certification review',
            isAccessibleForFree: true,
            mainEntityOfPage: `https://learnmicrobes.com/learn/${learnTopic.slug}`
          }
        ]
      };
    }

    if (visualPage) {
      // A page that has earned search impressions gets a listing written for the
      // person typing the query. Everything else keeps the generated form: card
      // title plus "Visual Guide", and the summary plus a shared tail. That tail
      // reads as boilerplate in a result listing, which is exactly why the pages
      // that get seen override it.
      return {
        title:
          visualPage.searchTitle ??
          `${/guide$/i.test(visualPage.title) ? visualPage.title : `${visualPage.title} Visual Guide`} | Learn Microbes`,
        description:
          visualPage.searchDescription ??
          `${visualPage.summary} Visual clinical microbiology bench card for students, ASCP review, and laboratory learning.`,
        canonicalPath: `/visuals/${visualPage.slug}`,
        ogType: 'article',
        structuredData: [
          breadcrumb([
            { name: 'Learn Microbes', path: '/' },
            { name: 'Visual Atlas', path: '/visuals' },
            { name: visualPage.title, path: `/visuals/${visualPage.slug}` }
          ]),
          {
            '@context': 'https://schema.org',
            '@type': ['Article', 'LearningResource'],
            headline: visualPage.title,
            description: visualPage.searchDescription ?? visualPage.summary,
            about: {
              '@type': 'DefinedTerm',
              name: visualPage.title,
              description: visualPage.searchDescription ?? visualPage.summary,
              inDefinedTermSet: 'https://learnmicrobes.com/visuals'
            },
            author: contentAuthor,
            publisher: sitePublisher,
            audience: studyAudience,
            learningResourceType: 'Visual bench reference card',
            educationalUse: 'Clinical microbiology study and ASCP certification review',
            isAccessibleForFree: true,
            isPartOf: {
              '@type': 'CollectionPage',
              name: 'Visual Atlas',
              url: 'https://learnmicrobes.com/visuals'
            },
            mainEntityOfPage: `https://learnmicrobes.com/visuals/${visualPage.slug}`
          }
        ]
      };
    }

    const routeMetadata: Record<string, { title: string; description: string; noIndex?: boolean }> = {
      '/': {
        title: baseTitle,
        description: baseDescription
      },
      '/daily': {
        title: 'Microbiology Question of the Day | Learn Microbes',
        description:
          'One clinical microbiology question every day, with the explanation and the bench card behind it. Free, no account needed, rotating through bacteriology, parasitology, mycology, virology and mycobacteriology.'
      },
      '/image-credits': {
        title: 'Image Credits | Learn Microbes',
        description: 'Sources, licences and terms for every photograph used in the Learn Microbes Visual Atlas, alongside our original bench-card artwork.'
      },
      '/lab-run': { title: 'Lab Run | Learn Microbes', description: 'Follow Maya through animated microbiology lessons and test your understanding.' },
      ...Object.fromEntries(labRuns.map(e => [runPath(e), {title: e.name + ' | Lab Run | Learn Microbes', description: e.question}])),
      '/mock-exam': {
        title: 'M(ASCP) Microbiology Mock Exam | Learn Microbes',
        description: 'Take one free 100-question adaptive microbiology mock exam with an account. See your scores by subject, review explanations and choose what to practice next.'
      },
      '/pro': {
        title: process.env.REACT_APP_CASE_PASS_ENABLED === 'true' ? 'Exam Pass | Learn Microbes Pro' : "What's Next for Learn Microbes | Learn Microbes",
        description: process.env.REACT_APP_CASE_PASS_ENABLED === 'true'
          ? 'Compare a free Learn Microbes account with the 90-day Exam Pass for additional clinical cases and unlimited adaptive mock exams.'
          : 'Explore upcoming Learn Microbes study tools and tell us which features would help you.'
      },
      '/about': {
        title: 'About Learn Microbes | Clinical Microbiology Study Platform',
        description: 'Learn about the Learn Microbes clinical microbiology study platform, mission, study tools, organism ID roadmaps, visual reactions, and what we are building next.'
      },
      '/mission': {
        title: 'Mission and Vision | Learn Microbes',
        description: 'Learn Microbes mission and vision for practical clinical microbiology learning, bench logic, visual reactions, saved progress, and study workflows.'
      },
      '/faq': {
        title: 'FAQ | Learn Microbes',
        description: 'Frequently asked questions about Learn Microbes accounts, ASCP review, new study tools, usernames, saved progress, and clinical microbiology study content.'
      },
      '/disclaimer': {
        title: 'Disclaimer | Learn Microbes',
        description: 'Learn Microbes educational disclaimer for clinical microbiology review, ASCP study support, certification requirements, and clinical decision limits.'
      },
      '/terms': {
        title: 'Terms of Use | Learn Microbes',
        description: 'Plain-language Learn Microbes terms of use for clinical microbiology study tools, the free mock exam, the Exam Pass, and acceptable platform use.'
      },
      '/privacy': {
        title: 'Privacy Policy | Learn Microbes',
        description: 'What Learn Microbes collects and why: account data, Supabase sign-in, Exam Pass purchase records, Google Analytics, browser storage, and how to request a copy or deletion of your data.'
      },
      '/refund-policy': {
        title: 'Refund Policy | Learn Microbes',
        description: 'How Exam Pass refunds work on Learn Microbes: a full refund within 14 days of purchase, how to ask, and what happens to your pass after a refund.'
      },
      '/ascp-microbiology-review': {
        title: 'ASCP Microbiology Review | M(ASCP) Study Hub | Learn Microbes',
        description: 'ASCP microbiology review hub for MLS students and M(ASCP) prep: study paths, clinical microbiology quizzes, biochemical tests, organism ID workflows, safety traps, and visual bench cards.'
      },
      '/certification-study-paths': {
        title: 'M(ASCP) and SM(ASCP) Microbiology Study Paths | Learn Microbes',
        description: 'Map ASCP microbiology content areas into practical study passes for M(ASCP), SM(ASCP), MLS coursework, weak-area review, and clinical microbiology certification prep.'
      },
      '/study-plan': {
        title: 'Microbiology Exam Countdown and Study Plan | Learn Microbes',
        description: 'Set an exam date and organize your microbiology review. Track study days and see how much time remains before your exam.'
      },
      '/study-quiz': {
        title: 'Clinical Microbiology Study Quiz | ASCP Review Practice | Learn Microbes',
        description: 'Practice clinical microbiology questions for ASCP review, MLS coursework, organism identification, bench tests, safety, mycology, parasitology, virology, and weak-area tracking.'
      },
      '/practice': {
        title: 'Clinical Microbiology Practice | Quiz and ASCP Review | Learn Microbes',
        description: 'Practice clinical microbiology with the Study Quiz, flashcards, and case studies for MLS students, ASCP review, and certification prep.'
      },
      '/case-study-simulator': {
        title: 'Clinical Microbiology Case Studies | Learn Microbes',
        description: 'Practice clinical microbiology with patient cases, step-by-step decisions and answer explanations. Browse free cases or filter by subject, difficulty and photos.'
      },
      '/flashcards': {
        title: 'Clinical Microbiology Flashcards | ASCP Review | Learn Microbes',
        description: 'Clinical microbiology flashcards for rapid recall, ASCP review, organism identification, biochemical tests, and bench interpretation patterns.'
      },
      '/learn': {
        title: 'Clinical Microbiology Learn Hub | MLS and ASCP Review | Learn Microbes',
        description: 'Browse clinical microbiology Learn pages for MLS students, ASCP review, organism identification, bench workflows, Gram stain logic, and diagnostic microbiology foundations.'
      },
      '/visuals': {
        title: 'Clinical Microbiology Visual Atlas | Learn Microbes',
        description: 'Visual bench cards for clinical microbiology reactions, organism clues, interpretation traps, and ASCP review-friendly study visuals.'
      },
      '/visuals/bacteriology': {
        title: 'Bacteriology Visual Atlas | Learn Microbes',
        description: 'Bacteriology visual bench cards for biochemical reactions, media patterns, growth clues, and clinical microbiology review.'
      },
      '/visuals/parasitology': {
        title: 'Parasitology Visual Atlas | Learn Microbes',
        description: 'Parasitology visual bench cards for ova, cysts, trophozoites, blood parasites, stains, and morphology-based clinical microbiology review.'
      },
      '/visuals/mycology': {
        title: 'Mycology Visual Atlas | Learn Microbes',
        description: 'Mycology visual bench cards for yeasts, molds, dimorphic fungi, dermatophytes, direct exams, and morphology-based clinical microbiology review.'
      },
      '/visuals/virology': {
        title: 'Virology Visual Atlas | Learn Microbes',
        description: 'Virology visual bench cards for cytopathic effects, inclusion patterns, molecular panels, serology patterns, and clinical microbiology review.'
      },
      '/biochemical-tests': {
        title: 'Biochemical Tests Review | Clinical Microbiology | Learn Microbes',
        description: 'Review clinical microbiology biochemical tests, principles, expected results, QC organisms, and exam-relevant interpretation traps.'
      },
      '/gram-positive-roadmap': {
        title: 'Gram-Positive Organism ID Roadmap | Learn Microbes',
        description: 'Practice Gram-positive organism identification using catalase, hemolysis, coagulase, PYR, optochin, bile solubility, and bench decision logic.'
      },
      '/gram-negative-roadmap': {
        title: 'Gram-Negative Organism ID Roadmap | Learn Microbes',
        description: 'Review Gram-negative organism identification with oxidase, lactose fermentation, biochemical patterns, and clinical microbiology workflow logic.'
      },
      '/obligate-anaerobe-roadmap': {
        title: 'Obligate Anaerobe Identification Roadmap | Learn Microbes',
        description: 'Work through obligate anaerobe ID by Gram reaction, spore formation, Clostridium and GPAC branches, key differentiators, and the safest next bench step.'
      },
      '/unknown-isolate-workup': {
        title: 'Unknown Isolate Workup | Organism ID Path | Learn Microbes',
        description: 'Build a bench workup path from specimen, Gram stain, colony, and early test clues. Organism identification practice for MLS students and ASCP review.'
      },
      '/syndrome-diagnostic-path': {
        title: 'Syndrome to Diagnostic Path | Clinical Microbiology | Learn Microbes',
        description: 'Match the presentation to a test strategy: bloodstream, CNS, respiratory, genital, and zoonotic syndromes mapped to specimens, NAAT, serology, and microscopy.'
      },
      '/special-pathogens': {
        title: 'Special Pathogens Hub | Anaerobic, Acid-Fast, Fastidious | Learn Microbes',
        description: 'For organisms where routine plate logic is the wrong start: anaerobic, acid-fast, intracellular, and fastidious agents, with specimen choice and safety steps.'
      },
      '/biochemical-calculator': {
        title: 'Enterics Biochemical Calculator | Enterobacteriaceae ID | Learn Microbes',
        description: 'Enter indole, methyl red, VP, citrate, H2S, urea, motility, and decarboxylase results to narrow Enterobacteriaceae. Biochemical ID practice for ASCP review.'
      },
      '/guides': {
        title: 'Clinical Microbiology Study Guides | Learn Microbes',
        description: 'Long-form walkthroughs that join Gram stain, colony, media and key tests into one decision: organism separation logic, parasitology, mycology and virology.'
      },
      '/do-not-routine-culture': {
        title: 'Special Pathogen Safety Review | Do Not Routine Culture | Learn Microbes',
        description: 'Review clinical microbiology safety escalation traps, special pathogens, and do-not-routine-culture workflows for bench learners and ASCP microbiology review.'
      },
      '/search': {
        noIndex: true,
        title: 'Search Clinical Microbiology Review Content | Learn Microbes',
        description: 'Search Learn Microbes for clinical microbiology Learn pages, biochemical tests, organism ID roadmaps, ASCP review topics, visual cards, and study tools.'
      },
      '/auth': {
        title: 'Sign In | Learn Microbes',
        description: 'Sign in to save clinical microbiology progress, bookmarks, quiz history, and your Learn Microbes study profile.',
        noIndex: true
      },
      '/login': {
        title: 'Sign In | Learn Microbes',
        description: 'Sign in to save clinical microbiology progress, bookmarks, quiz history, and your Learn Microbes study profile.',
        noIndex: true
      },
      '/register': {
        title: 'Create Account | Learn Microbes',
        description: 'Create a Learn Microbes account to save clinical microbiology progress, bookmarks, quiz history, and your study profile.',
        noIndex: true
      },
      '/account': {
        title: 'Study Account | Learn Microbes',
        description: 'View saved Learn Microbes progress, bookmarks, quiz history, weak areas, and clinical microbiology study account details.',
        noIndex: true
      }
    };

    const metadata = routeMetadata[path] ?? {
      title: activeTool ? `${activeTool} | Learn Microbes` : baseTitle,
      description: baseDescription
    };

    return {
      ...metadata,
      canonicalPath: path,
      structuredData: breadcrumb([
        { name: 'Learn Microbes', path: '/' },
        { name: metadata.title.replace(/\s+\|\s+Learn Microbes.*$/, ''), path }
      ])
    };
  }, [activeTool, location.pathname]);

  return (
    <div className={`app-container ${activeTool === 'Study Quiz' ? 'study-quiz-route' : ''}`}>
      <SEO {...seoMetadata} />
      <SiteHeader
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        toolGroups={toolGroups}
      />

      <main className={`app-main ${isHomeRoute ? 'app-main--home' : ''}`.trim()}>
        {isHomeRoute ? (
          <div className="home-v1">
            <section className="home-hero" aria-labelledby="home-title">
              <div className="home-hero-copy">
                <span className="lm-kicker">Clinical microbiology &amp; ASCP review</span>
                <h1 id="home-title">Learn the bench, not the list.</h1>
                <p>
                  Practice clinical microbiology with short quizzes, real lab images and timed mock exams.
                </p>
                <div className="home-hero-actions">
                  {user ? (
                    <Link
                      className="lm-btn lm-btn--primary"
                      to={homeQuizProgress.answered > 0 ? '/study-quiz' : '/practice'}
                    >
                      {homeQuizProgress.answered > 0 ? 'Resume quiz' : 'Start practicing'}
                    </Link>
                  ) : (
                    <>
                      <Link className="lm-btn lm-btn--primary" to={homeQuizProgress.answered ? '/study-quiz' : '/study-quiz?starter=1'}>
                        {homeQuizProgress.answered ? 'Continue practice' : homeQuizProgress.starter === 5 ? 'Review my 5 answers' : homeQuizProgress.starter ? 'Resume quick practice' : 'Try 5 free questions'}
                      </Link>
                      <Link className="lm-btn lm-btn--secondary" to="/mock-exam">Take a free mock exam</Link>
                      <small className="home-access-note">Practice as a guest · Free account for the mock exam</small>
                    </>
                  )}
                  {latestLabRun && (
                    <Link
                      to={runPath(latestLabRun)}
                      className="home-hero-watch"
                      onClick={() => trackEvent('tool_opened', { location: 'home_hero_lab_run', tool_name: 'Lab Run', path: runPath(latestLabRun) })}
                    >
                      <span className="home-hero-watch-maya" aria-hidden="true">
                        <img src={`${process.env.PUBLIC_URL}/lab-run/maya.png`} alt="" width="330" height="516" />
                      </span>
                      <span className="home-hero-watch-copy">
                        <span className="home-hero-watch-kicker">Lab Run · New episode</span>
                        <strong>Watch Maya solve it</strong>
                        <span>{latestLabRun.question} · {latestLabRun.duration}</span>
                      </span>
                      <span className="home-hero-watch-play" aria-hidden="true"><FontAwesomeIcon icon={faPlay} /></span>
                    </Link>
                  )}
                </div>

                <div className="home-search" ref={dashboardSearchRef}>
                  <label className="home-search-label" htmlFor="dashboard-hero-search-input">Search Learn Microbes</label>
                  <div className="home-search-box">
                    <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
                    <input
                      id="dashboard-hero-search-input"
                      type="search"
                      value={dashboardSearchQuery}
                      placeholder="Organism, test, medium, or term"
                      role="combobox"
                      aria-expanded={isDashboardSearchOpen}
                      aria-controls="dashboard-hero-search-results"
                      aria-activedescendant={
                        isDashboardSearchOpen && dashboardSearchResults[selectedDashboardSearchIndex]
                          ? `dashboard-hero-search-option-${dashboardSearchResults[selectedDashboardSearchIndex].id}`
                          : undefined
                      }
                      onChange={(event) => {
                        setHomeSearchIntent(true);
                        setDashboardSearchQuery(event.target.value);
                        setIsDashboardSearchOpen(true);
                      }}
                      onFocus={() => {
                        setHomeSearchIntent(true);
                        setIsDashboardSearchOpen(true);
                      }}
                      onKeyDown={handleDashboardSearchKeyDown}
                    />
                  </div>
                  {isDashboardSearchOpen && (
                    <div className="home-search-menu" id="dashboard-hero-search-results" role="listbox">
                      {dashboardSearch?.correctedQuery && (
                        <span className="home-search-correction">Showing results for <strong>{dashboardSearch.correctedQuery}</strong></span>
                      )}
                      {dashboardSearchResults.length > 0 ? (
                        dashboardSearchResults.map((result, index) => (
                          <button
                            type="button"
                            id={`dashboard-hero-search-option-${result.id}`}
                            key={result.id}
                            className={`home-search-option ${index === selectedDashboardSearchIndex ? 'active' : ''}`}
                            role="option"
                            aria-selected={index === selectedDashboardSearchIndex}
                            onMouseEnter={() => setSelectedDashboardSearchIndex(index)}
                            onClick={() => handleDashboardSearchSelect(result)}
                          >
                            <span>{searchKindLabels[result.kind]}</span>
                            <strong><Highlight text={result.title} words={dashboardSearch?.highlightWords ?? []} /></strong>
                            <small><Highlight text={bestSnippet(result, dashboardSearch?.highlightWords ?? [], 120)} words={dashboardSearch?.highlightWords ?? []} /></small>
                          </button>
                        ))
                      ) : (
                        <div className="home-search-empty">
                          {dashboardSearch ? 'No close matches. Press Enter for suggestions.' : 'Loading…'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="home-hero-media" aria-hidden="true">
                <img
                  src={`${process.env.PUBLIC_URL}/learn-microbes-bench-cover.webp`}
                  srcSet={`${process.env.PUBLIC_URL}/learn-microbes-bench-cover-960.webp 960w, ${process.env.PUBLIC_URL}/learn-microbes-bench-cover.webp 1672w`}
                  sizes="(max-width: 760px) 100vw, 1100px"
                  width={1672}
                  height={941}
                  alt=""
                />
              </div>
            </section>

            <PlanShortcut />
            <section className="home-tasks" aria-labelledby="home-tasks-title">
              <h2 id="home-tasks-title" className="lm-kicker home-tasks-title">What are you trying to do?</h2>
              <div className="home-task-grid">
                {homeTasks.map((task) => (
                  <Link
                    key={task.path}
                    to={task.path}
                    className="home-task"
                    onClick={() => trackEvent('tool_opened', { location: 'home_tool_card', tool_name: task.title, path: task.path })}
                  >
                    <img className="home-task-art" src={task.image} alt="" width={120} height={75} loading="lazy" decoding="async" />
                    <span className="home-task-copy">
                      <strong>{task.title}</strong>
                    </span>
                    <span className="home-task-cta">
                      {task.cta}
                      <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>


            {isMobile && !isHomeScreenHintDismissed && (
              <section className="dashboard-home-screen-hint" aria-label="Add Learn Microbes to your phone">
                <div className="dashboard-home-screen-hint-copy">
                  <AppPhone className="dashboard-home-screen-hint-phone" />
                  <span className="dashboard-kicker">Mobile study shortcut</span>
                  <h2>Save Learn Microbes to your phone.</h2>
                  <p>
                    A Learn Microbes app is in development. Until then, open the site like an app from your Home Screen. On iPhone Safari, tap Share then Add to Home Screen. On Android Chrome, tap the menu then Add to Home screen or Install app.
                  </p>
                </div>
                <button type="button" onClick={dismissHomeScreenHint} aria-label="Dismiss Add to Home Screen hint">
                  Dismiss
                </button>
              </section>
            )}

            <section className="home-account" aria-labelledby="home-account-title">
              {user ? (
                <div className="home-account-panel lm-panel">
                  <div className="home-account-copy">
                    <span className="lm-kicker home-kicker-row">
                      {homeQuizProgress.answered > 0 ? 'Pick up where you left off' : 'Start here'}
                      {homeQuizProgress.streak > 0 && <FontAwesomeIcon icon={faFire} className="home-streak-icon" aria-hidden="true" />}
                    </span>
                    <h2 id="home-account-title">
                      {homeQuizProgress.answered > 0 ? 'Resume your quiz' : 'A few questions is enough to start.'}
                    </h2>
                    <p>
                      {homeQuizProgress.answered > 0
                        ? `${homeQuizProgress.answered} question${homeQuizProgress.answered === 1 ? '' : 's'} answered in your last session. Continue where you stopped, or pick a new area.`
                        : 'Pick an area and answer a few questions. Every answer comes with an explanation.'}
                    </p>
                  </div>
                  {(homeQuizProgress.streak > 0 || homeQuizProgress.bestStreak > 0) && (
                    <div className="home-account-stats">
                      <div className="lm-stat">
                        <span className="lm-stat-icon" aria-hidden="true"><FontAwesomeIcon icon={faFire} /></span>
                        <div>
                          <strong>{homeQuizProgress.streak}</strong>
                          <small>Answer streak</small>
                        </div>
                      </div>
                      <div className="lm-stat">
                        <span className="lm-stat-icon" aria-hidden="true"><FontAwesomeIcon icon={faTrophy} /></span>
                        <div>
                          <strong>{homeQuizProgress.bestStreak}</strong>
                          <small>Best streak</small>
                        </div>
                      </div>
                    </div>
                  )}
                  <Link
                    className="lm-btn lm-btn--primary lm-btn--block"
                    to={homeQuizProgress.answered > 0 ? '/study-quiz' : '/practice'}
                  >
                    {homeQuizProgress.answered > 0 ? 'Resume quiz' : 'Start practicing'}
                    <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="home-account-panel lm-panel">
                  <div className="home-account-copy">
                    <span className="lm-kicker">Free to use</span>
                    <h2 id="home-account-title">Keep your quiz history</h2>
                    <p>
                      Answer 15 questions as a guest. A free account lets you keep practicing, review misses and take one timed mock exam.
                    </p>
                  </div>
                  <div className="home-free-actions">
                    <button type="button" className="lm-btn lm-btn--primary" onClick={() => handleCreateAccountClick('home_free_panel')}>
                      Create a free account
                    </button>
                    <Link className="lm-btn lm-btn--secondary" to="/practice">
                      Browse practice first
                    </Link>
                  </div>
                </div>
              )}
            </section>

            <section className="home-daily-grid" aria-label="Question of the day and featured bench card">
              <div className="home-daily lm-panel">
                <span className="lm-kicker">Question of the day</span>
                <h2>{todaysSubject}</h2>
                <p className="home-daily-prompt">Pick an answer, then see the explanation. No sign-up needed.</p>
                {isFeaturedNear && <Suspense fallback={null}><DailyPreview /></Suspense>}
                <Link className="lm-btn lm-btn--primary" to="/daily">Answer today&rsquo;s question</Link>
              </div>

              <div className="home-featured lm-panel" ref={featuredCardRef}>
                <span className="lm-kicker">Featured bench card</span>
                <h2>{featuredBenchCard.title}</h2>
                <p>{featuredBenchCard.summary}</p>
                {/* The drawing is a second way into the card for touch and mouse;
                    the button below is the keyboard and screen-reader path. */}
                <Link
                  className="home-featured-media"
                  to={`/visuals/${featuredBenchCard.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {isFeaturedNear ? (
                    <Suspense fallback={<span className="home-featured-placeholder" />}>
                      <FeaturedBenchVisual slug={featuredBenchCard.slug} />
                    </Suspense>
                  ) : (
                    <span className="home-featured-placeholder" />
                  )}
                </Link>
                <Link className="lm-btn lm-btn--primary" to={`/visuals/${featuredBenchCard.slug}`}>
                  Open bench card
                </Link>
              </div>
            </section>

            <StudentTestimonials />

          </div>
        ) : (
          <Suspense fallback={<div className="route-loading" aria-busy="true" style={{ minHeight: '60vh' }} />}>
            <Outlet />
          </Suspense>
        )}
      </main>

      <SiteFooter />
      <MobileBackButton />
      {isHomeRoute && (
        <div className="home-app-badge" role="note">
          <AppPhone />
          <span>
            <strong>Learn Microbes app</strong>
            <span className="lm-footer-app-tag">In development</span>
          </span>
        </div>
      )}
      <button
        type="button"
        className="persistent-feedback-btn"
        onClick={() => handleFeedbackClick('persistent_feedback_button')}
      >
        Send feedback
      </button>
      {showDepthNudge && !isStarterQuiz && !isNudgeDismissed && !user && (
        <div className="depth-nudge" role="status" aria-live="polite">
          <div className="depth-nudge-inner">
            <span>Sign in to save your quiz history, Learn progress, and bookmarks.</span>
            <button
              type="button"
              className="depth-nudge-cta"
              onClick={() => {
                setShowDepthNudge(false);
                navigate(buildAuthRedirectPath('/login', `${location.pathname}${location.search}`));
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className="depth-nudge-dismiss"
              aria-label="Dismiss"
              onClick={() => {
                setShowDepthNudge(false);
                setIsNudgeDismissed(true);
                sessionStorage.setItem('lm_nudge_dismissed', 'true');
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
