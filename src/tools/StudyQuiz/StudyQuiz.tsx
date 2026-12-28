import { beginReview, restoreReview, selectDrills, type ReviewRound } from './quizRound';
import { useStudyStorage } from '../../hooks/useStudyStorage';
import {
  quizStateKey as QUIZ_STORAGE_KEY, starterKey, guestStudy, devicePreferences, type StudyStorage,
  guestQuizCountKey as GUEST_QUIZ_COUNT_STORAGE_KEY, guestQuizLimit as GUEST_QUIZ_QUESTION_LIMIT
} from '../../utils/studyStorage';
import { logStudy } from '../../utils/studyPlan';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  faCheckCircle,
  faClock,
  faFire,
  faFlaskVial,
  faLock,
  faRotateRight,
  faShieldHalved,
  faTrophy,
  faXmarkCircle
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import EmailCaptureForm from '../../components/EmailCapture/EmailCaptureForm';
import { biochemicalTestsData } from '../BiochemicalTests/biochemicalData';
import { gramPositiveRoadmap } from '../GramPositiveRoadmap/data';
import { gramNegativeRoadmap } from '../GramNegativeRoadmap/gnrdata';
import { obligateAnaerobeRoadmap } from '../ObligateAnaerobeRoadmap/anaerobedata';
import { escalationCards } from '../DoNotRoutineCulture/DoNotRoutineCulture';
import type { RoadmapStep } from '../RoadmapExperience/RoadmapExperience';
import { questionBank } from '../../data/questionBank';
import { benchAreaKey } from '../../data/benchAreas';
import type { QuestionBankArea } from '../../data/questionBank';
import { useAuth } from '../../context/AuthContext';
import { useQuizHistory } from '../../hooks/useQuizHistory';
import { supabase } from '../../lib/supabaseClient';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import { trackEvent } from '../../utils/analytics';
import { mockExamLabel, useMockAccess } from '../../hooks/useMockAccess';
import './StudyQuiz.css';

type QuizCategory =
  | 'all'
  | 'bench-tests'
  | 'organism-id'
  | 'safety'
  | 'preanalytics'
  | 'bacteriology'
  | 'mycobacteriology'
  | 'virology'
  | 'parasitology'
  | 'mycology'
  | 'postanalytics';
type QuizDifficulty = 'beginner' | 'intermediate' | 'advanced';

type QuizQuestion = {
  id: string;
  category: Exclude<QuizCategory, 'all'>;
  difficulty: QuizDifficulty;
  prompt: string;
  choices: string[];
  answer: string;
  explanation: string;
  source: string;
};

type QuizAttempt = {
  questionId: string;
  selectedAnswer: string;
  correctAnswer: string;
};

type SavedQuizState = {
  category?: QuizCategory;
  difficulty?: QuizDifficulty;
  questionIndex?: number;
  answeredIds?: string[];
  correctIds?: string[];
  missedAttempts?: QuizAttempt[];
  review?: ReviewRound;
  questionId?: string;
};

type LeaderboardEntry = {
  rank: number;
  displayName: string;
  score: number;
  attemptCount?: number;
  accuracyPercent?: number | null;
  isCurrentUser?: boolean;
};

type LeaderboardUserRank = {
  rank: number;
  score: number;
  attemptCount?: number;
  accuracyPercent?: number | null;
} | null;

// get_study_quiz_leaderboard never returns user ids or email-derived names.
type LeaderboardRpcRow = {
  rank: number | string | null;
  display_name: string | null;
  total_score: number | string | null;
  attempt_count: number | string | null;
  accuracy_percent: number | null;
  is_current_user: boolean | null;
};

type LeaderboardScope = 'weekly' | 'allTime';

// Room for the sticky site header when the takeaway scrolls to the top.
// Keep in step with the scroll margins on .study-quiz-feedback.
const REVEAL_TOP_CLEARANCE = 96;
const STREAK_STORAGE_KEY = 'learnmicrobes_study_quiz_streak';
const BEST_STREAK_STORAGE_KEY = 'learnmicrobes_study_quiz_best_streak';
const TIMED_MODE_STORAGE_KEY = 'learnmicrobes_study_quiz_timed_mode';
const QUIZ_TIMER_SECONDS = 60;

export function guestQuestionsLeft() {
  try {
    return Math.max(0, GUEST_QUIZ_QUESTION_LIMIT - Math.max(
      getSavedNumber(GUEST_QUIZ_COUNT_STORAGE_KEY), getSavedQuizState(guestStudy)?.answeredIds?.length ?? 0
    ));
  } catch { return 0; }
}

export function consumeGuestQuestion() {
  const left = guestQuestionsLeft();
  if (!left) return false;
  return devicePreferences.setItem(GUEST_QUIZ_COUNT_STORAGE_KEY, String(GUEST_QUIZ_QUESTION_LIMIT - left + 1));
}
const CONFETTI_PIECES = 20;
const LEADERBOARD_ROW_LIMIT = 10;
// A guest who answers this many questions has a session worth keeping, so the
// sign-in prompt appears then rather than only after the last question.
const GUEST_SAVE_PROMPT_AFTER = 5;

/**
 * Future freemium leaderboard integration:
 * replace this static preview with GET /api/study-quiz/leaderboard?scope=global.
 * Expected shape: { rank: number; displayName: string; score: number; streak: number; tier: 'free' | 'premium' }[].
 * The current modal intentionally avoids fetching until accounts, auth, and payments are ready.
 */
const leaderboardPreview = [
  { rank: 1, displayName: 'Bench Ace', score: 9820 },
  { rank: 2, displayName: 'Gram Stain Pro', score: 9460 },
  { rank: 3, displayName: 'Plate Reader', score: 9180 },
  { rank: 4, displayName: 'Catalase Champ', score: 8840 },
  { rank: 5, displayName: 'QC Master', score: 8610 }
];

const primaryCategoryKeys: QuizCategory[] = ['all', 'bench-tests', 'organism-id', 'safety'];
const expandedCategoryKeys: QuizCategory[] = [
  'preanalytics',
  'bacteriology',
  'mycobacteriology',
  'virology',
  'parasitology',
  'mycology',
  'postanalytics'
];

const cleanText = (text: string) => text
  .replace(/\s+/g, ' ')
  .trim();

const stripTerminalPunctuation = (text: string) => cleanText(text).replace(/[.?!]+$/g, '');

const firstSentence = (text: string) => {
  const cleaned = cleanText(text);
  const match = cleaned.match(/^[^.!?]+[.!?]?/);

  return match ? match[0] : cleaned;
};

const getSavedQuizState = (storage: StudyStorage): SavedQuizState | null => {
  const saved = storage.getItem(QUIZ_STORAGE_KEY);
  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
};

const getSavedNumber = (key: string, storage: StudyStorage = devicePreferences) => {
  const saved = Number(storage.getItem(key));
  return Number.isFinite(saved) && saved > 0 ? saved : 0;
};

const getStartOfLocalWeekIso = () => {
  const today = new Date();
  const day = today.getDay();
  const daysSinceMonday = (day + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - daysSinceMonday);
  monday.setHours(0, 0, 0, 0);

  return monday.toISOString();
};

const unique = (items: string[]) => Array.from(new Set(items.filter(Boolean)));

const makeChoices = (answer: string, preferredDistractors: string[], fallbackDistractors: string[] = [], offset = 0) => {
  const pool = unique([...preferredDistractors, ...fallbackDistractors].filter((item) => item !== answer));
  const rotated = [...pool.slice(offset), ...pool.slice(0, offset)];

  return unique([answer, ...rotated]).slice(0, 4);
};

const rotateChoices = (choices: string[], questionIndex: number) => {
  if (choices.length <= 1) {
    return choices;
  }

  const shift = questionIndex % choices.length;
  return [...choices.slice(shift), ...choices.slice(0, shift)];
};

const roadmapEndpointQuestions = (
  label: string,
  roadmap: RoadmapStep[],
  category: Exclude<QuizCategory, 'all'>
): QuizQuestion[] => {
  const endpoints = roadmap.flatMap((step) => step.options
    .filter((option) => option.conclusion && option.tests && option.tests.length >= 2)
    .map((option) => ({
      step,
      conclusion: cleanText(option.conclusion as string),
      tests: option.tests as string[]
    })));
  const allAnswers = unique(endpoints.map((endpoint) => endpoint.conclusion));

  return endpoints.slice(0, 28).flatMap((endpoint, index) => {
    const siblingAnswers = unique(endpoint.step.options
      .filter((option) => option.conclusion && cleanText(option.conclusion) !== endpoint.conclusion)
      .map((option) => cleanText(option.conclusion as string)));
    const beginnerClues = stripTerminalPunctuation(endpoint.tests.slice(0, 2).map(cleanText).join('; '));
    const intermediateClues = stripTerminalPunctuation(endpoint.tests.slice(0, 3).map(cleanText).join('; '));
    const advancedClues = stripTerminalPunctuation(endpoint.tests.slice(0, 4).map(cleanText).join('; '));

    return [{
      id: `${label.toLowerCase().replace(/\s+/g, '-')}-beginner-${index}`,
      category,
      difficulty: 'beginner' as const,
      prompt: `Which organism or group matches these high-yield clues: ${beginnerClues}?`,
      choices: rotateChoices(makeChoices(endpoint.conclusion, allAnswers, [], index + 1), index),
      answer: endpoint.conclusion,
      explanation: `${endpoint.conclusion} fits the ${cleanText(endpoint.step.question)} branch because of: ${beginnerClues}.`,
      source: label
    }, {
      id: `${label.toLowerCase().replace(/\s+/g, '-')}-intermediate-${index}`,
      category,
      difficulty: 'intermediate' as const,
      prompt: `Which organism or group best fits this profile: ${intermediateClues}?`,
      choices: rotateChoices(makeChoices(endpoint.conclusion, siblingAnswers, allAnswers, index + 1), index),
      answer: endpoint.conclusion,
      explanation: `${endpoint.conclusion} fits the ${cleanText(endpoint.step.question)} branch because of: ${intermediateClues}.`,
      source: label
    }, {
      id: `${label.toLowerCase().replace(/\s+/g, '-')}-advanced-${index}`,
      category,
      difficulty: 'advanced' as const,
      prompt: `A close-lookalike isolate has this pattern: ${advancedClues}. Which endpoint is most consistent?`,
      choices: rotateChoices(makeChoices(endpoint.conclusion, siblingAnswers, allAnswers, index + 2), index),
      answer: endpoint.conclusion,
      explanation: `${endpoint.conclusion} is the best fit among close branch lookalikes from ${cleanText(endpoint.step.question)}.`,
      source: label
    }];
  });
};

const buildQuizQuestions = (): QuizQuestion[] => {
  const testNames = biochemicalTestsData.map((test) => test.name);
  const testsByCategory = new Map<string, string[]>();
  biochemicalTestsData.forEach((test) => {
    testsByCategory.set(test.category, [...(testsByCategory.get(test.category) ?? []), test.name]);
  });
  const qcOrganisms = unique(biochemicalTestsData.flatMap((test) => [test.qcPositive, test.qcNegative].map(cleanText)));

  const principleQuestions = biochemicalTestsData.slice(0, 32).map((test, index) => ({
    id: `test-principle-${test.id}`,
    category: 'bench-tests' as const,
    difficulty: 'beginner' as const,
    prompt: `Which bench test matches this principle: ${stripTerminalPunctuation(firstSentence(test.principle))}?`,
    choices: rotateChoices(makeChoices(test.name, testsByCategory.get(test.category) ?? [], testNames, index + 2), index),
    answer: test.name,
    explanation: `${test.name}: ${firstSentence(test.expectedResults)}`,
    source: 'Biochemical Tests'
  }));

  const qcQuestions = biochemicalTestsData
    .filter((test) => test.qcPositive && test.qcNegative)
    .slice(0, 18)
    .map((test, index) => ({
      id: `test-qc-${test.id}`,
      category: 'bench-tests' as const,
      difficulty: 'intermediate' as const,
      prompt: `Which organism is listed as the positive QC for ${test.name}?`,
      choices: rotateChoices(makeChoices(cleanText(test.qcPositive), qcOrganisms, [], index + 5), index),
      answer: cleanText(test.qcPositive),
      explanation: `${test.name} positive QC: ${cleanText(test.qcPositive)}. Negative QC: ${cleanText(test.qcNegative)}.`,
      source: 'Biochemical Tests'
    }));

  const expectedResultQuestions = biochemicalTestsData
    .filter((test) => test.expectedResults)
    .slice(0, 24)
    .map((test, index) => ({
      id: `test-result-${test.id}`,
      category: 'bench-tests' as const,
      difficulty: 'advanced' as const,
      prompt: `Which test is most associated with this result pattern: ${stripTerminalPunctuation(firstSentence(test.expectedResults))}?`,
      choices: rotateChoices(makeChoices(test.name, testsByCategory.get(test.category) ?? [], testNames, index + 3), index),
      answer: test.name,
      explanation: `${test.name} uses this result pattern because: ${firstSentence(test.principle)}`,
      source: 'Biochemical Tests'
    }));

  const organismQuestions = [
    ...roadmapEndpointQuestions('Gram Positive Roadmap', gramPositiveRoadmap, 'organism-id'),
    ...roadmapEndpointQuestions('Gram Negative Roadmap', gramNegativeRoadmap, 'organism-id'),
    ...roadmapEndpointQuestions('Anaerobe Roadmap', obligateAnaerobeRoadmap, 'organism-id')
  ];

  const beginnerSafetyChoices = [
    'Stop routine workup and escalate according to local biosafety or reference-lab policy.',
    'Proceed with routine biochemical identification at the open bench.',
    'Ignore exposure history if the Gram stain is unclear.',
    'Report as normal flora without additional correlation.'
  ];

  const advancedSafetyChoices = [
    'Pause routine manipulation and use the indicated safety, special-method, or reference workflow.',
    'Perform extra open-bench subculture until the organism is easier to identify.',
    'Use a routine biochemical panel first, then decide whether the exposure matters.',
    'Assume a negative routine culture excludes the organism.'
  ];

  const safetyQuestions = escalationCards.flatMap((card, index) => [{
    id: `safety-beginner-${card.id}`,
    category: 'safety' as const,
    difficulty: 'beginner' as const,
    prompt: `${card.organism}: ${stripTerminalPunctuation(card.trigger)}. What is the best next move?`,
    choices: rotateChoices(beginnerSafetyChoices, index),
    answer: beginnerSafetyChoices[0],
    explanation: `${card.organism}: ${card.doInstead[0]} Avoid: ${card.avoid.slice(0, 2).join(', ')}.`,
    source: 'Do Not Routine Culture'
  }, {
    id: `safety-intermediate-${card.id}`,
    category: 'safety' as const,
    difficulty: 'intermediate' as const,
    prompt: `${card.organism}: which workflow is most appropriate?`,
    choices: rotateChoices(makeChoices(card.doInstead[0], card.doInstead.slice(1), card.avoid, index), index),
    answer: card.doInstead[0],
    explanation: `${card.organism}: ${card.studentPearl} Avoid: ${card.avoid.slice(0, 2).join(', ')}.`,
    source: 'Do Not Routine Culture'
  }, {
    id: `safety-advanced-${card.id}`,
    category: 'safety' as const,
    difficulty: 'advanced' as const,
    prompt: `Which action best avoids the common safety trap for ${card.organism}?`,
    choices: rotateChoices(advancedSafetyChoices, index),
    answer: advancedSafetyChoices[0],
    explanation: `${card.organism}: ${card.studentPearl} Do instead: ${card.doInstead.slice(0, 2).join(' ')}`,
    source: 'Do Not Routine Culture'
  }]);

  // Shared with the case studies so the two surfaces cannot drift apart.
  const questionBankCategoryMap: Record<QuestionBankArea, Exclude<QuizCategory, 'all'>> = benchAreaKey;

  const authoredQuestions = questionBank
    .filter((question) => question.status === 'published')
    .map((question) => ({
      id: question.id,
      category: questionBankCategoryMap[question.area],
      difficulty: question.difficulty,
      prompt: question.prompt,
      choices: question.choices,
      answer: question.answer,
      explanation: question.explanation,
      source: question.source
    }));

  const generated = [...principleQuestions, ...qcQuestions, ...expectedResultQuestions, ...organismQuestions, ...safetyQuestions];
  return [...authoredQuestions, ...selectDrills(authoredQuestions, generated)];
};

const categoryLabels: Record<QuizCategory, string> = {
  all: 'All questions',
  'bench-tests': 'Bench tests',
  'organism-id': 'Organism ID',
  safety: 'Safety',
  preanalytics: 'Preanalytics',
  bacteriology: 'Bacteriology',
  mycobacteriology: 'Mycobacteriology',
  virology: 'Virology',
  parasitology: 'Parasitology',
  mycology: 'Mycology',
  postanalytics: 'Postanalytics'
};

const difficultyLabels: Record<QuizDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced'
};

const difficultyDescriptions: Record<QuizDifficulty, string> = {
  beginner: 'Broad recognition with friendlier answer choices.',
  intermediate: 'Routine bench profiles with closer choices.',
  advanced: 'Lookalikes, result-pattern traps, and safety reasoning.'
};

export type StudyQuizCategory = QuizCategory;
export type StudyQuizDifficulty = QuizDifficulty;

export const studyQuizCategoryLabels = categoryLabels;
export const studyQuizDifficultyLabels = difficultyLabels;
export const studyQuizDifficultyDescriptions = difficultyDescriptions;

let cachedQuizStats: {
  totalQuestions: number;
  categoryCounts: Record<Exclude<QuizCategory, 'all'>, number>;
  difficultyCounts: Record<QuizDifficulty, number>;
} | null = null;

/**
 * Question counts for the Practice hub, built from the same source as the quiz
 * itself so the numbers a student sees always match what they get.
 */
export const getStudyQuizStats = () => {
  if (cachedQuizStats) {
    return cachedQuizStats;
  }

  const questions = buildQuizQuestions();
  const categoryCounts = {} as Record<Exclude<QuizCategory, 'all'>, number>;
  const difficultyCounts: Record<QuizDifficulty, number> = {
    beginner: 0,
    intermediate: 0,
    advanced: 0
  };

  (Object.keys(categoryLabels) as QuizCategory[]).forEach((key) => {
    if (key !== 'all') {
      categoryCounts[key] = 0;
    }
  });

  questions.forEach((question) => {
    categoryCounts[question.category] += 1;
    difficultyCounts[question.difficulty] += 1;
  });

  cachedQuizStats = {
    totalQuestions: questions.length,
    categoryCounts,
    difficultyCounts
  };

  return cachedQuizStats;
};

type StudyQuizProps = {
  initialCategory?: QuizCategory;
  initialDifficulty?: QuizDifficulty;
  embedded?: boolean;
};

const StudyQuiz: React.FC<StudyQuizProps> = ({ initialCategory, initialDifficulty, embedded = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentAuthRedirect = `${location.pathname}${location.search}`;
  const { user } = useAuth();
  const { quizHistoryError, saveQuizAttempt } = useQuizHistory();

  const shuffleChoices = (question: QuizQuestion): QuizQuestion => {
    const choices = [...question.choices];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = choices[i];
      choices[i] = choices[j];
      choices[j] = temp;
    }
    return { ...question, choices };
  };

  const allQuestions = useMemo(() => buildQuizQuestions().map(shuffleChoices), []);
  const storage = useStudyStorage();
  const savedState = useMemo(() => getSavedQuizState(storage), [storage]);
  const questionsById = useMemo(() => new Map(allQuestions.map(q => [q.id, q])), [allQuestions]);

  // Practice page deep links (/study-quiz?category=mycology&difficulty=beginner) preset the quiz.
  const linkedFilters = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const linkedCategory = params.get('category') as QuizCategory | null;
    const linkedDifficulty = params.get('difficulty') as QuizDifficulty | null;

    return {
      category: linkedCategory && categoryLabels[linkedCategory] ? linkedCategory : undefined,
      difficulty: linkedDifficulty && difficultyLabels[linkedDifficulty] ? linkedDifficulty : undefined
    };
  }, [location.search]);

  const presetCategory = initialCategory ?? linkedFilters.category;
  const presetDifficulty = initialDifficulty ?? linkedFilters.difficulty;
  const hasInitialFilter = Boolean(presetCategory || presetDifficulty);
  const savedCategory = presetCategory ?? (savedState?.category && categoryLabels[savedState.category] ? savedState.category : 'all');
  const savedDifficulty = presetDifficulty ?? (savedState?.difficulty && difficultyLabels[savedState.difficulty] ? savedState.difficulty : 'intermediate');
  const [category, setCategory] = useState<QuizCategory>(savedCategory);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>(savedDifficulty);
  const [review, setReview] = useState(() => {
    if (hasInitialFilter && (presetCategory && presetCategory !== savedState?.category ||
        presetDifficulty && presetDifficulty !== savedState?.difficulty)) return null;
    return restoreReview(savedState?.review, questionsById);
  });
  const reviewMissedOnly = !!review;
  const [questionIndex, setQuestionIndex] = useState(() => {
    if (review) return Math.max(0, review.ids.indexOf(savedState?.questionId ?? ''));
    if (hasInitialFilter || savedState?.review) return 0;
    // An editorial change can shift every index after a retired drill.
    if (savedState?.questionId) {
      const filtered = allQuestions.filter(q => (savedCategory === 'all' || savedCategory === q.category) && q.difficulty === savedDifficulty);
      return Math.max(0, filtered.findIndex(q => q.id === savedState.questionId));
    }
    return Math.max(0, savedState?.questionIndex ?? 0);
  });
  const [normalAnswer, setNormalAnswer] = useState('');
  const [answeredIds, setAnsweredIds] = useState<string[]>((savedState?.answeredIds ?? []).filter((id) => questionsById.has(id)));
  const [correctIds, setCorrectIds] = useState<string[]>((savedState?.correctIds ?? []).filter((id) => questionsById.has(id)));
  const [guestAnsweredCount, setGuestAnsweredCount] = useState(() => Math.max(
    getSavedNumber(GUEST_QUIZ_COUNT_STORAGE_KEY),
    (savedState?.answeredIds ?? []).filter((id) => questionsById.has(id)).length
  ));
  const [missedAttempts, setMissedAttempts] = useState<QuizAttempt[]>((savedState?.missedAttempts ?? []).filter((attempt) => questionsById.has(attempt.questionId)));
  const [streak, setStreak] = useState(() => getSavedNumber(STREAK_STORAGE_KEY, storage));
  const [bestStreak, setBestStreak] = useState(() => getSavedNumber(BEST_STREAK_STORAGE_KEY, storage));
  const [isTimedMode, setIsTimedMode] = useState(() => storage.getItem(TIMED_MODE_STORAGE_KEY) === 'true');
  const [timeRemaining, setTimeRemaining] = useState(QUIZ_TIMER_SECONDS);
  const [showConfetti, setShowConfetti] = useState(false);
  const [quizSaveMessage, setQuizSaveMessage] = useState('');
  const [isSavingQuizAttempt, setIsSavingQuizAttempt] = useState(false);
  const [isMissedDrawerOpen, setIsMissedDrawerOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(() => expandedCategoryKeys.includes(savedCategory));
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGuestLimitModalOpen, setIsGuestLimitModalOpen] = useState(false);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[] | null>(null);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardUserRank, setLeaderboardUserRank] = useState<LeaderboardUserRank>(null);
  const [leaderboardScope, setLeaderboardScope] = useState<LeaderboardScope>('weekly');
  const lastSavedAttemptSignature = useRef('');
  const pendingSaves = useRef(new Set<string>());
  const answerChanged = useRef(false);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const hasPickedLeaderboardScope = useRef(false);
  const hasAutoSwitchedLeaderboardScope = useRef(false);
  const hasTrackedQuizStart = useRef(false);
  const hasTrackedGuestGate = useRef(false);
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const shouldScrollToQuestion = useRef(false);
  // Set only by a fresh answer, so stepping back to an answered question
  // does not move the page.
  const shouldRevealFeedback = useRef(false);
  const missedQuestionIds = useMemo(
    () => missedAttempts.map((attempt) => attempt.questionId),
    [missedAttempts]
  );
  const missedQuestions = useMemo(
    () => allQuestions.filter((question) => missedQuestionIds.includes(question.id)),
    [allQuestions, missedQuestionIds]
  );
  const categoryCounts = useMemo(() => {
    const counts: Record<QuizCategory, number> = {
      all: allQuestions.length,
      'bench-tests': 0,
      'organism-id': 0,
      safety: 0,
      preanalytics: 0,
      bacteriology: 0,
      mycobacteriology: 0,
      virology: 0,
      parasitology: 0,
      mycology: 0,
      postanalytics: 0
    };

    allQuestions.forEach((question) => {
      counts[question.category] += 1;
    });

    return counts;
  }, [allQuestions]);
  const difficultyCounts = useMemo(() => {
    const counts: Record<QuizDifficulty, number> = {
      beginner: 0,
      intermediate: 0,
      advanced: 0
    };

    allQuestions
      .filter((question) => category === 'all' || question.category === category)
      .forEach((question) => {
        counts[question.difficulty] += 1;
      });

    return counts;
  }, [allQuestions, category]);

  const visibleQuestions = useMemo(() => (
    review
      ? review.ids.map(id => questionsById.get(id)!)
      : allQuestions.filter((question) => (
        (category === 'all' || question.category === category) && question.difficulty === difficulty
      ))
  ), [allQuestions, category, difficulty, questionsById, review]);

  const currentQuestion = visibleQuestions.length > 0
    ? visibleQuestions[questionIndex % visibleQuestions.length]
    : null;
  const currentQuestionId = currentQuestion?.id ?? '';
  const selectedAnswer = review ? review.answers[currentQuestionId] ?? '' : normalAnswer;
  const isAnswered = Boolean(selectedAnswer);
  const isCorrect = currentQuestion ? selectedAnswer === currentQuestion.answer : false;
  const hasReachedGuestQuestionLimit = !user && guestAnsweredCount >= GUEST_QUIZ_QUESTION_LIMIT;
  const isQuestionLockedForGuest = hasReachedGuestQuestionLimit && !isAnswered;
  const round = useMemo(() => {
    const answered = visibleQuestions.filter(q => review ? !!review.answers[q.id] : answeredIds.includes(q.id));
    const missed = answered.filter(q => review ? review.answers[q.id] !== q.answer : !correctIds.includes(q.id));
    return { answered, missed };
  }, [visibleQuestions, review, answeredIds, correctIds]);
  const visibleAnsweredCount = round.answered.length;
  const visibleMissedQuestions = round.missed;
  const visibleCorrectCount = visibleAnsweredCount - visibleMissedQuestions.length;
  const scoreText = `${visibleCorrectCount}/${visibleAnsweredCount}`;
  const progressPercent = visibleQuestions.length > 0
    ? Math.round((visibleAnsweredCount / visibleQuestions.length) * 100)
    : 0;
  const isQuizComplete = visibleQuestions.length > 0 && visibleAnsweredCount === visibleQuestions.length;
  const showGuestSavePrompt = !user && (isQuizComplete || visibleAnsweredCount >= GUEST_SAVE_PROMPT_AFTER);
  const visibleAccuracyPercent = visibleAnsweredCount >= 3 || isQuizComplete
    ? Math.round((visibleCorrectCount / visibleAnsweredCount) * 100)
    : null;
  const sourceTypeLabel = currentQuestion?.source.startsWith('Learn Microbes original question bank')
    ? 'Learn Microbes starter'
    : 'Generated practice';
  const timerPercent = Math.max(0, Math.round((timeRemaining / QUIZ_TIMER_SECONDS) * 100));
  const timerState = timeRemaining <= 10 ? 'urgent' : timeRemaining <= 25 ? 'warning' : '';
  const missedAttemptMap = useMemo(
    () => new Map(missedAttempts.map((attempt) => [attempt.questionId, attempt])),
    [missedAttempts]
  );

  const buildQuizAttemptPayload = useCallback(() => {
    const questionCount = Math.max(visibleAnsweredCount, 1);
    const missedCategoryLabels = unique(visibleMissedQuestions.map((question) => categoryLabels[question.category]));
    const missedSourceLabels = unique(visibleMissedQuestions.map((question) => question.source));
    const weakAreas = missedCategoryLabels.length > 0
      ? missedCategoryLabels.slice(0, 4)
      : missedSourceLabels.slice(0, 4);

    return {
      attemptId: review?.attemptId,
      quizName: reviewMissedOnly ? 'Study Quiz - Missed Review' : 'Study Quiz',
      category: reviewMissedOnly ? 'Missed review' : categoryLabels[category],
      difficulty: reviewMissedOnly ? 'Mixed' : difficultyLabels[difficulty],
      questionCount,
      correctCount: visibleCorrectCount,
      missedCount: visibleMissedQuestions.length,
      scorePercent: Math.round((visibleCorrectCount / questionCount) * 100),
      weakAreas
    };
  }, [
    category,
    difficulty,
    reviewMissedOnly,
    review?.attemptId,
    visibleAnsweredCount,
    visibleCorrectCount,
    visibleMissedQuestions
  ]);

  const currentAttemptSignature = useMemo(() => {
    if (visibleAnsweredCount === 0) {
      return '';
    }

    const payload = buildQuizAttemptPayload();

    return [
      payload.quizName,
      payload.category,
      payload.difficulty,
      payload.questionCount,
      payload.correctCount,
      payload.missedCount,
      payload.attemptId,
      round.answered.map(q => q.id).join(','),
      round.missed.map(q => q.id).join(',')
    ].join('|');
  }, [round, buildQuizAttemptPayload, visibleAnsweredCount]);

  const hasSavedCurrentAttempt = review?.saved ||
    (currentAttemptSignature !== '' && lastSavedAttemptSignature.current === currentAttemptSignature);
  const saveDisabled = !visibleAnsweredCount || isSavingQuizAttempt || hasSavedCurrentAttempt || (reviewMissedOnly && !isQuizComplete);

  const saveCurrentQuizAttempt = useCallback(async (isAutomatic = false) => {
    if (pendingSaves.current.has(currentAttemptSignature) || review?.saved || (review && !isQuizComplete)) return;
    if (visibleAnsweredCount === 0) {
      setQuizSaveMessage('Answer at least one question before saving a quiz session.');
      return;
    }

    if (!user) {
      if (!isAutomatic) {
        navigate(buildAuthRedirectPath('/login', currentAuthRedirect));
      }
      return;
    }

    const payload = buildQuizAttemptPayload();
    const signature = currentAttemptSignature;

    if (lastSavedAttemptSignature.current === signature) {
      if (!isAutomatic) {
        setQuizSaveMessage('This quiz session is already saved.');
      }
      return;
    }

    pendingSaves.current.add(signature);
    setIsSavingQuizAttempt(true);
    setQuizSaveMessage('');

    const result = await saveQuizAttempt(payload)
      .catch(() => ({ ok: false, message: 'Could not save this session. Please try again.' }))
      .finally(() => {
        pendingSaves.current.delete(signature);
        setIsSavingQuizAttempt(pendingSaves.current.size > 0);
      });

    if (result.ok) {
      lastSavedAttemptSignature.current = signature;
      if (review) setReview(active => active === review ? { ...active, saved: true } : active);
      setLeaderboardEntries(null);
      setLeaderboardUserRank(null);
    }

    setQuizSaveMessage(result.message);
  }, [
    buildQuizAttemptPayload,
    currentAttemptSignature,
    review,
    isQuizComplete,
    currentAuthRedirect,
    navigate,
    saveQuizAttempt,
    user,
    visibleAnsweredCount
  ]);

  const handleOpenLeaderboard = () => {
    hasPickedLeaderboardScope.current = false;
    hasAutoSwitchedLeaderboardScope.current = false;
    setLeaderboardEntries(null);
    setLeaderboardUserRank(null);
    setIsLeaderboardOpen(true);
  };

  const handleLeaderboardScopeChange = (scope: LeaderboardScope) => {
    hasPickedLeaderboardScope.current = true;
    setLeaderboardScope(scope);
    setLeaderboardEntries(null);
    setLeaderboardUserRank(null);
  };

  const loadLeaderboard = useCallback(async () => {
    if (!user) {
      setLeaderboardEntries([]);
      setLeaderboardUserRank(null);
      return;
    }

    if (!supabase) {
      setLeaderboardEntries(leaderboardPreview);
      setLeaderboardUserRank(null);
      return;
    }

    setLeaderboardLoading(true);

    // Ranking happens server-side across every learner (RLS would hide other
    // learners' rows from a direct query). The RPC returns the top rows plus the
    // signed-in learner's own row when they rank outside them.
    const { data: rpcRows, error: rpcError } = await supabase
      .rpc('get_study_quiz_leaderboard', {
        row_limit: LEADERBOARD_ROW_LIMIT,
        since: leaderboardScope === 'weekly' ? getStartOfLocalWeekIso() : null
      });

    if (rpcError || !rpcRows) {
      setLeaderboardEntries(leaderboardPreview);
      setLeaderboardUserRank(null);
      setLeaderboardLoading(false);
      return;
    }

    const rankedEntries: LeaderboardEntry[] = (rpcRows as LeaderboardRpcRow[]).map((entry, index) => {
      const rank = Number(entry.rank ?? index + 1);

      return {
        rank,
        displayName: entry.display_name?.trim() || `Learner ${rank}`,
        score: Number(entry.total_score ?? 0),
        attemptCount: Number(entry.attempt_count ?? 0),
        accuracyPercent: entry.accuracy_percent,
        isCurrentUser: Boolean(entry.is_current_user)
      };
    });
    const currentUserEntry = rankedEntries.find((entry) => entry.isCurrentUser);

    // The weekly board only counts sessions from Monday, so it is legitimately
    // empty early in the week. Fall back to All time once, unless the learner
    // picked the scope themselves, rather than opening on a blank list.
    if (
      leaderboardScope === 'weekly'
      && rankedEntries.length === 0
      && !hasPickedLeaderboardScope.current
      && !hasAutoSwitchedLeaderboardScope.current
    ) {
      hasAutoSwitchedLeaderboardScope.current = true;
      setLeaderboardScope('allTime');
      setLeaderboardEntries(null);
      setLeaderboardUserRank(null);
      setLeaderboardLoading(false);
      return;
    }

    setLeaderboardEntries(rankedEntries.filter((entry) => entry.rank <= LEADERBOARD_ROW_LIMIT));
    setLeaderboardUserRank(currentUserEntry ? {
      rank: currentUserEntry.rank,
      score: currentUserEntry.score,
      attemptCount: currentUserEntry.attemptCount,
      accuracyPercent: currentUserEntry.accuracyPercent
    } : null);
    setLeaderboardLoading(false);
  }, [leaderboardScope, user]);


  useEffect(() => {
    storage.setItem(QUIZ_STORAGE_KEY, JSON.stringify({
      category,
      difficulty,
      questionIndex,
      answeredIds,
      correctIds,
      missedAttempts,
      review,
      questionId: currentQuestionId
    }));
  }, [category, difficulty, questionIndex, currentQuestionId, answeredIds, correctIds, missedAttempts, review, storage]);

  useEffect(() => {
    if (questionIndex >= visibleQuestions.length) {
      setQuestionIndex(0);
      setNormalAnswer('');
    }
  }, [questionIndex, visibleQuestions.length]);

  useEffect(() => {
    // A restored, newly filtered or previously completed set is never a new result.
    if (!answerChanged.current) return;
    answerChanged.current = false;
    if (isQuizComplete && user) void saveCurrentQuizAttempt(true);
  }, [isQuizComplete, saveCurrentQuizAttempt, user]);

  useEffect(() => {
    setTimeRemaining(QUIZ_TIMER_SECONDS);
    setShowConfetti(false);
  }, [currentQuestionId]);

  useEffect(() => {
    if (!currentQuestion || !isTimedMode || isAnswered || hasReachedGuestQuestionLimit || timeRemaining <= 0) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTimeRemaining((seconds) => Math.max(seconds - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentQuestion, hasReachedGuestQuestionLimit, isAnswered, isTimedMode, timeRemaining]);

  useEffect(() => {
    if (!showConfetti) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setShowConfetti(false), 1200);
    return () => window.clearTimeout(timeout);
  }, [showConfetti]);

  useEffect(() => {
    if (expandedCategoryKeys.includes(category)) {
      setIsCategoryExpanded(true);
    }
  }, [category]);

  useEffect(() => {
    if (!isLeaderboardOpen || leaderboardEntries !== null) {
      return;
    }

    loadLeaderboard();
  }, [isLeaderboardOpen, leaderboardEntries, loadLeaderboard]);
  useEffect(() => {
    if (isLeaderboardOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isLeaderboardOpen]);


  const handleCategoryChange = (nextCategory: QuizCategory) => {
    setCategory(nextCategory);
    setQuestionIndex(0);
    setNormalAnswer('');
    setReview(null);
    setQuizSaveMessage('');
  };

  const handleDifficultyChange = (nextDifficulty: QuizDifficulty) => {
    setDifficulty(nextDifficulty);
    setQuestionIndex(0);
    setNormalAnswer('');
    setReview(null);
    setQuizSaveMessage('');
  };

  // After an answer the takeaway renders below the choices, usually past the
  // fold. The Next button is already on screen (the action bar is sticky), so
  // bring the takeaway up to sit just above that bar; if it is too long to fit,
  // show it from its first line instead.
  useEffect(() => {
    if (!selectedAnswer || !shouldRevealFeedback.current) {
      return;
    }

    shouldRevealFeedback.current = false;
    const feedback = feedbackRef.current;
    const actions = actionsRef.current;

    if (!feedback || !actions) {
      return;
    }

    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    // Keep keyboard focus with the result as the page scrolls to the takeaway.
    if (document.activeElement?.matches('.study-quiz-choices button:focus-visible')) {
      feedback.querySelector('strong')?.focus({ preventScroll: true });
    }
    const fits = feedback.offsetHeight <= window.innerHeight - REVEAL_TOP_CLEARANCE - actions.offsetHeight - 16;

    if (fits) {
      feedback.scrollIntoView({ behavior, block: 'nearest' });
    } else {
      feedback.scrollIntoView({ behavior, block: 'start' });
    }
  }, [selectedAnswer]);

  // Moving to another question does not move the page, and the page is tall:
  // a long prompt, four multi-line choices and a takeaway put the action bar
  // several hundred pixels below the question it belongs to. Measured on a
  // 390px screen, the next question landed between 105 and 301 pixels ABOVE
  // the viewport on six consecutive questions, so a student had to scroll up
  // every single time to read what they were answering.
  //
  // Only fires when a nav button asked for it, so changing category or
  // difficulty - which also resets the index - does not yank the page.
  useEffect(() => {
    if (!shouldScrollToQuestion.current) {
      return;
    }

    shouldScrollToQuestion.current = false;
    const card = cardRef.current;

    if (!card) {
      return;
    }

    if (actionsRef.current?.querySelector('button:focus-visible')) {
      card.focus({ preventScroll: true });
    }
    const { top } = card.getBoundingClientRect();

    // Already sitting below the sticky header: leave the page where it is
    // rather than nudging it for no reason.
    if (top >= REVEAL_TOP_CLEARANCE) {
      return;
    }

    // Instant, not smooth. Two reasons. Moving to another question is a context
    // switch rather than a reveal, so animating 300px of travel on every tap
    // just reads as lag. And smooth is not dependable: measured here, a browser
    // reporting prefers-reduced-motion: false still dropped a smooth scrollTo
    // entirely - no scroll events, no movement - while the same call with auto
    // landed exactly on target. A guard cannot catch that, so do not rely on it.
    window.scrollTo({ top: Math.max(0, top + window.scrollY - REVEAL_TOP_CLEARANCE) });
  }, [questionIndex]);

  const handleAnswer = (choice: string) => {
    if (!currentQuestion || isAnswered || isQuestionLockedForGuest) {
      return;
    }

    if (!hasTrackedQuizStart.current) {
      hasTrackedQuizStart.current = true;
      trackEvent('quiz_started', { is_guest: !user, entry: location.state?.fromAtlas ? 'atlas' : 'study' });
    }
    if (!reviewMissedOnly && !answeredIds.includes(currentQuestion.id) &&
        visibleAnsweredCount + 1 === visibleQuestions.length) {
      trackEvent('quiz_completed', { is_guest: !user, question_count: visibleQuestions.length });
    }
    logStudy(storage, currentQuestion.id, currentQuestion.category, choice === currentQuestion.answer);
    const isNewGuestAnswer = !user && !answeredIds.includes(currentQuestion.id);
    shouldRevealFeedback.current = true;
    setQuizSaveMessage('');
    answerChanged.current = reviewMissedOnly || !answeredIds.includes(currentQuestion.id);
    if (review) {
      setReview({ ...review, answers: { ...review.answers, [currentQuestion.id]: choice } });
    } else {
      setNormalAnswer(choice);
      setAnsweredIds(ids => ids.includes(currentQuestion.id) ? ids : [...ids, currentQuestion.id]);
    }
    if (isNewGuestAnswer) {
      setGuestAnsweredCount((count) => {
        const nextCount = count + 1;
        devicePreferences.setItem(GUEST_QUIZ_COUNT_STORAGE_KEY, String(nextCount));
        return nextCount;
      });
    }

    if (choice === currentQuestion.answer) {
      if (!review) setCorrectIds((ids) => ids.includes(currentQuestion.id) ? ids : [...ids, currentQuestion.id]);
      setMissedAttempts((attempts) => attempts.filter((attempt) => attempt.questionId !== currentQuestion.id));
      setShowConfetti(true);
      setStreak((currentStreak) => {
        const nextStreak = currentStreak + 1;
        storage.setItem(STREAK_STORAGE_KEY, String(nextStreak));
        setBestStreak((currentBest) => {
          const nextBest = Math.max(currentBest, nextStreak);
          storage.setItem(BEST_STREAK_STORAGE_KEY, String(nextBest));
          return nextBest;
        });

        return nextStreak;
      });
      return;
    }

    if (!review) setCorrectIds(ids => ids.filter(id => id !== currentQuestion.id));
    setStreak(0);
    storage.setItem(STREAK_STORAGE_KEY, '0');
    setMissedAttempts((attempts) => [
      {
        questionId: currentQuestion.id,
        selectedAnswer: choice,
        correctAnswer: currentQuestion.answer
      },
      ...attempts.filter((attempt) => attempt.questionId !== currentQuestion.id)
    ]);
  };

  const exitReview = () => {
    setQuestionIndex(review?.returnIndex ?? 0);
    setReview(null);
    setNormalAnswer('');
    setQuizSaveMessage('');
    setIsMissedDrawerOpen(false);
  };
  const atReviewEnd = reviewMissedOnly && questionIndex === visibleQuestions.length - 1;

  const handleNext = () => {
    if (visibleQuestions.length === 0) {
      return;
    }

    if (atReviewEnd && isQuizComplete) {
      if (!isSavingQuizAttempt) exitReview();
      return;
    }

    if (hasReachedGuestQuestionLimit) {
      if (!hasTrackedGuestGate.current) {
        hasTrackedGuestGate.current = true;
        trackEvent('quiz_gate_reached', {
          questions_answered: guestAnsweredCount
        });
      }
      setIsGuestLimitModalOpen(true);
      return;
    }

    shouldScrollToQuestion.current = true;
    setQuestionIndex(index => atReviewEnd && review
      ? visibleQuestions.findIndex(q => !review.answers[q.id])
      : (index + 1) % visibleQuestions.length);
    setNormalAnswer('');
  };

  const handlePrevious = () => {
    if (visibleQuestions.length === 0) {
      return;
    }

    shouldScrollToQuestion.current = true;
    setQuestionIndex((index) => (index - 1 + visibleQuestions.length) % visibleQuestions.length);
    setNormalAnswer('');
    setIsGuestLimitModalOpen(false);
  };

  const handleShowAllQuestions = () => {
    setCategory('all');
    setDifficulty('beginner');
    setQuestionIndex(0);
    setNormalAnswer('');
    setReview(null);
    setQuizSaveMessage('');
    setIsGuestLimitModalOpen(false);
  };

  const handleRestart = () => {
    hasTrackedQuizStart.current = false;
    lastSavedAttemptSignature.current = '';
    setQuestionIndex(0);
    setNormalAnswer('');
    setAnsweredIds([]);
    setCorrectIds([]);
    setMissedAttempts([]);
    setReview(null);
    setQuizSaveMessage('');
    setIsGuestLimitModalOpen(false);
    setStreak(0);
    setTimeRemaining(QUIZ_TIMER_SECONDS);
    storage.removeItem(QUIZ_STORAGE_KEY);
    storage.setItem(STREAK_STORAGE_KEY, '0');
  };

  const handleTimedModeToggle = () => {
    setIsTimedMode((timedMode) => {
      const nextTimedMode = !timedMode;
      storage.setItem(TIMED_MODE_STORAGE_KEY, String(nextTimedMode));
      setTimeRemaining(QUIZ_TIMER_SECONDS);
      return nextTimedMode;
    });
  };

  const handleReviewMissed = () => {
    if (review) {
      exitReview();
      return;
    }
    if (!missedQuestions.length) return;
    setQuizSaveMessage('');
    lastSavedAttemptSignature.current = '';
    setReview(beginReview(missedQuestions, questionIndex));
    setIsMissedDrawerOpen(true);
    setQuestionIndex(0);
    setNormalAnswer('');
  };

  useEffect(() => {
    if (!isMissedDrawerOpen) return;
    const trigger = reviewButton.current;
    drawerRef.current?.querySelector('button')?.focus({ preventScroll: true });
    return () => trigger?.focus({ preventScroll: true });
  }, [isMissedDrawerOpen]);

  const handleClearMissed = () => {
    setMissedAttempts([]);
    setReview(null);
    setQuizSaveMessage('');
    setQuestionIndex(0);
    setNormalAnswer('');
    setIsMissedDrawerOpen(false);
  };

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      const isEditing = tagName === 'input' || tagName === 'textarea' || target?.isContentEditable;

      if (isMissedDrawerOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          setIsMissedDrawerOpen(false);
        } else if (event.key === 'Tab') {
          const controls = drawerRef.current?.querySelectorAll('button');
          if (!controls?.length) return;
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey ? target === first : target === last) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }
        return;
      }
      if (isEditing || isLeaderboardOpen || isGuestLimitModalOpen) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  });

  return (
    <div className={`study-quiz-page ${embedded ? 'embedded' : ''}`}>
      <div className="study-quiz-layout">
        <aside className="study-quiz-left-rail" aria-label="Quiz setup">
          <header className="study-quiz-hero">
            <div className="study-quiz-header-actions">
              <button
                type="button"
                className="study-quiz-icon-button leaderboard"
                onClick={handleOpenLeaderboard}
                aria-label="Open quiz leaderboard"
              >
                <FontAwesomeIcon icon={faTrophy} />
              </button>
            </div>
            <div className="study-quiz-hero-copy">
              <span className="study-quiz-kicker">Practice lab</span>
              <h1>Microbiology practice questions</h1>
              <p>
                Choose a topic or try a mixed quiz. Read the explanation after each answer to see which clues mattered.
              </p>
            </div>
            <div className="study-quiz-score-card" aria-label="Quiz session summary">
              <span>Score</span>
              <strong>{scoreText}</strong>
            </div>
          </header>

          <div
            className="study-quiz-progress-track"
            role="progressbar"
            aria-label="Answered questions in this set"
            aria-valuemin={0}
            aria-valuemax={visibleQuestions.length}
            aria-valuenow={visibleAnsweredCount}
          >
            <span style={{ width: `${progressPercent}%` }} />
          </div>

          <section className={`study-quiz-command-center ${isSettingsOpen ? 'open' : ''}`} aria-label="Quiz controls">
            <button
              type="button"
              className="study-quiz-settings-toggle"
              onClick={() => setIsSettingsOpen((open) => !open)}
              aria-expanded={isSettingsOpen}
            >
              <span>Quiz settings</span>
              <strong>{categoryLabels[category]} / {difficultyLabels[difficulty]}</strong>
            </button>

            <div className="study-quiz-settings-body">
              <div className={`study-quiz-streak-badge ${streak > 0 ? 'active' : ''}`} aria-label={`Current streak ${streak}. Best streak ${bestStreak}.`}>
                <FontAwesomeIcon icon={faFire} />
                <span>Streak</span>
                <strong>{streak}</strong>
                <small>Best {bestStreak}</small>
              </div>

            {isTimedMode && (
              <div
                className={`study-quiz-timer-meter ${timerState}`}
                role="progressbar"
                aria-label="Time remaining for this question"
                aria-valuemin={0}
                aria-valuemax={QUIZ_TIMER_SECONDS}
                aria-valuenow={timeRemaining}
              >
                <span style={{ width: `${timerPercent}%` }} />
              </div>
            )}

            <button
              type="button"
              className={`study-quiz-timed-toggle ${isTimedMode ? 'active' : ''}`}
              onClick={handleTimedModeToggle}
              aria-pressed={isTimedMode}
            >
              <FontAwesomeIcon icon={faClock} />
              <span>Timed mode</span>
              <strong>{isTimedMode ? `${timeRemaining}s` : 'Off'}</strong>
            </button>

            <div className="study-quiz-controls">
              <span className="study-quiz-control-label">Category</span>
              <div className="study-quiz-categories" role="group" aria-label="Question category">
                {primaryCategoryKeys.map((item) => (
                  <button
                    key={item}
                    type="button"
                    title={`${categoryCounts[item]} questions`}
                    className={category === item ? 'active' : ''}
                    onClick={() => handleCategoryChange(item)}
                    aria-label={`${categoryLabels[item]}, ${categoryCounts[item]} questions`}
                    aria-pressed={category === item}
                  >
                    <span>{categoryLabels[item]}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="study-quiz-category-toggle"
                  onClick={() => setIsCategoryExpanded((expanded) => !expanded)}
                  aria-expanded={isCategoryExpanded}
                >
                  {isCategoryExpanded ? 'Fewer' : 'More categories'}
                </button>
                {isCategoryExpanded && expandedCategoryKeys.map((item) => (
                  <button
                    key={item}
                    type="button"
                    title={`${categoryCounts[item]} questions`}
                    className={category === item ? 'active' : ''}
                    onClick={() => handleCategoryChange(item)}
                    aria-label={`${categoryLabels[item]}, ${categoryCounts[item]} questions`}
                    aria-pressed={category === item}
                  >
                    <span>{categoryLabels[item]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="study-quiz-controls">
              <span className="study-quiz-control-label">Difficulty</span>
              <div className="study-quiz-difficulty" role="group" aria-label="Quiz difficulty">
                {(Object.keys(difficultyLabels) as QuizDifficulty[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    title={`${difficultyCounts[item]} questions. ${difficultyDescriptions[item]}`}
                    className={difficulty === item ? 'active' : ''}
                    onClick={() => handleDifficultyChange(item)}
                    aria-label={`${difficultyLabels[item]}, ${difficultyCounts[item]} questions. ${difficultyDescriptions[item]}`}
                    aria-pressed={difficulty === item}
                  >
                    <span>{difficultyLabels[item]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="study-quiz-utility-actions">
              <button type="button" className="study-quiz-reset" onClick={handleRestart}>
                <FontAwesomeIcon icon={faRotateRight} />
                Reset
              </button>
              <button type="button" className="study-quiz-leaderboard-action" onClick={handleOpenLeaderboard}>
                <FontAwesomeIcon icon={faTrophy} />
                Leaderboard
              </button>
              <button
                type="button"
                className="study-quiz-save"
                onClick={() => saveCurrentQuizAttempt(false)}
                disabled={saveDisabled}
              >
                {isSavingQuizAttempt ? 'Saving...' : hasSavedCurrentAttempt ? 'Session saved' : user ? 'Save session' : 'Sign in to save'}
              </button>
              <button
                type="button"
                className={`study-quiz-review ${reviewMissedOnly ? 'active' : ''}`}
                ref={reviewButton}
                onClick={handleReviewMissed}
                disabled={!review && missedQuestions.length === 0}
              >
                {reviewMissedOnly ? 'Exit missed review' : `Review missed (${missedQuestions.length})`}
              </button>
            </div>

            {(quizSaveMessage || quizHistoryError) && (
              <p className={`study-quiz-save-status ${quizHistoryError ? 'error' : ''}`} role={quizHistoryError ? 'alert' : 'status'}>
                {quizHistoryError || quizSaveMessage}
              </p>
            )}
            </div>
          </section>
        </aside>

        <section className="study-quiz-main-rail" aria-label="Active quiz question">
          <div className="study-quiz-set-meta">
            <span>{visibleAnsweredCount} / {visibleQuestions.length} answered</span>
            <span>
              {review ? `${visibleCorrectCount} correct` : `Accuracy: ${visibleAccuracyPercent === null ? 'after 3 answers' : visibleAccuracyPercent + '%'}`}
            </span>
          </div>

          {showGuestSavePrompt && (
            <div className="study-quiz-save-gate">
              <p>Sign in to save this session and join the leaderboard.</p>
              <button
                type="button"
                className="study-quiz-save-gate-cta"
                onClick={() => navigate(buildAuthRedirectPath('/login', currentAuthRedirect))}
              >
                Sign in to save
              </button>
            </div>
          )}

          {/* The end of a set is the one moment someone has proof the site is
              worth hearing from again, so the update list is offered here and
              nowhere else in the quiz. */}
          {isQuizComplete && !review && (
            <section className="study-quiz-updates" aria-labelledby="study-quiz-updates-title">
              <h2 id="study-quiz-updates-title">Hear when new practice lands</h2>
              <EmailCaptureForm source="quiz_result" />
            </section>
          )}

          {currentQuestion ? (
            <main
              ref={cardRef}
              tabIndex={-1}
              className={`study-quiz-card ${isAnswered && !isCorrect ? 'shake' : ''}`}
            >
              {showConfetti && (
                <div className="study-quiz-confetti" aria-hidden="true">
                  {Array.from({ length: CONFETTI_PIECES }).map((_, index) => (
                    <span key={`confetti-${index}`} />
                  ))}
                </div>
              )}
              <div className="study-quiz-card-header">
                <span>
                  <FontAwesomeIcon icon={currentQuestion.category === 'safety' ? faShieldHalved : faFlaskVial} />
                  {reviewMissedOnly ? 'Missed review' : categoryLabels[currentQuestion.category]}
                </span>
                <span>{difficultyLabels[currentQuestion.difficulty]}</span>
                <span className="study-quiz-source-type">{sourceTypeLabel}</span>
                <span>{questionIndex + 1} of {visibleQuestions.length}</span>
              </div>

              <h2>{currentQuestion.prompt}</h2>
              {isTimedMode && timeRemaining === 0 && !isAnswered && (
                <p className="study-quiz-timer-alert" role="status" aria-live="polite">
                  Time is up. Choose an answer, then review the explanation.
                </p>
              )}

              <div className="study-quiz-choices">
                {currentQuestion.choices.map((choice, index) => {
                  const answerStateLabel = isAnswered
                    ? choice === currentQuestion.answer && choice === selectedAnswer
                      ? 'Your answer / Correct answer'
                      : choice === currentQuestion.answer
                        ? 'Correct answer'
                        : choice === selectedAnswer
                          ? 'Your answer'
                          : ''
                    : '';
                  const className = isAnswered
                    ? choice === currentQuestion.answer
                      ? 'correct'
                      : choice === selectedAnswer
                        ? 'incorrect'
                        : ''
                    : '';

                  return (
                    <button
                      key={choice}
                      type="button"
                      className={className}
                      onClick={() => handleAnswer(choice)}
                      disabled={isQuestionLockedForGuest}
                      aria-pressed={selectedAnswer === choice}
                      aria-label={answerStateLabel ? `${choice}. ${answerStateLabel}` : choice}
                    >
                      <span className="study-quiz-choice-letter">{String.fromCharCode(65 + index)}</span>
                      <span className="study-quiz-choice-body">
                        <span className="study-quiz-choice-text">{choice}</span>
                        {answerStateLabel && (
                          <span className="study-quiz-answer-state">{answerStateLabel}</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  ref={feedbackRef}
                  className={`study-quiz-feedback ${isCorrect ? 'correct' : 'incorrect'}`}
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <div>
                    <FontAwesomeIcon icon={isCorrect ? faCheckCircle : faXmarkCircle} />
                    <strong tabIndex={-1}>{isCorrect ? 'Correct' : 'Incorrect'}</strong>
                  </div>
                  <span className="study-quiz-feedback-label">Bench takeaway</span>
                  <p>{currentQuestion.explanation}</p>
                  {review && isQuizComplete && (
                    <p className="study-quiz-review-result">
                      Review complete. {visibleCorrectCount} of {visibleQuestions.length} correct.
                      {user && (isSavingQuizAttempt ? ' Saving…' : hasSavedCurrentAttempt ? ' Saved.' : ' Use Save session to retry saving.')}
                    </p>
                  )}
                </div>
              )}

              <div className="study-quiz-actions" ref={actionsRef}>
                <button type="button" onClick={handlePrevious} aria-label="Previous question">
                  Previous
                </button>
                <button type="button" onClick={handleNext} disabled={atReviewEnd && isQuizComplete && isSavingQuizAttempt}>
                  {atReviewEnd && isQuizComplete ? 'Finish review' :
                    hasReachedGuestQuestionLimit ? 'Sign in to continue' : atReviewEnd ? 'Next unanswered' : 'Next question'}
                </button>
              </div>

              <div className="study-quiz-mobile-save-row">
                <button
                  type="button"
                  className="study-quiz-save"
                  onClick={() => saveCurrentQuizAttempt(false)}
                  disabled={saveDisabled}
                >
                  {isSavingQuizAttempt ? 'Saving...' : hasSavedCurrentAttempt ? 'Session saved' : user ? 'Save session' : 'Sign in to save'}
                </button>
              </div>
            </main>
          ) : (
            <main className="study-quiz-card study-quiz-empty-state">
              <span className="study-quiz-empty-kicker">No matching set</span>
              <h2>No questions match this filter yet.</h2>
              <p>Try All categories or a different difficulty.</p>
              <button type="button" onClick={handleShowAllQuestions}>
                Show all questions
              </button>
            </main>
          )}

          {(isQuizComplete || (user && hasSavedCurrentAttempt)) && <MockExamNext />}
        </section>
      </div>

      {isGuestLimitModalOpen && !user && (
        <div className="study-quiz-guest-modal-backdrop" role="presentation" onClick={() => setIsGuestLimitModalOpen(false)}>
          <section className="study-quiz-guest-modal" role="dialog" aria-modal="true" aria-labelledby="study-quiz-guest-limit-title" onClick={(e) => e.stopPropagation()}>
            <span className="study-quiz-guest-modal-kicker">
              <FontAwesomeIcon icon={faLock} />
              Guest practice checkpoint
            </span>
            <h2 id="study-quiz-guest-limit-title">Continue practicing with a free account.</h2>
            <p>
              You have completed {GUEST_QUIZ_QUESTION_LIMIT} guest questions. Sign in to keep going and save your quiz history, missed review, and progress.
            </p>
            <div className="study-quiz-guest-modal-actions">
              <button
                type="button"
                onClick={() => {
                  trackEvent('gate_cta_signup_clicked', { gate: 'quiz_gate' });
                  navigate(buildAuthRedirectPath('/register', currentAuthRedirect));
                }}
              >
                Create free account to save your progress
              </button>
              <button type="button" onClick={() => navigate(buildAuthRedirectPath('/login', currentAuthRedirect))}>
                Sign in
              </button>
            </div>
            <button
              type="button"
              className="study-quiz-guest-modal-secondary"
              onClick={() => setIsGuestLimitModalOpen(false)}
            >
              Keep reviewing this question
            </button>
          </section>
        </div>
      )}

      {isMissedDrawerOpen && (
        <aside ref={drawerRef} className="study-quiz-missed-panel open" role="dialog" aria-modal="true" aria-label="Missed question review list">
          <div className="study-quiz-missed-header">
            <div>
              <span>Review queue</span>
              <h2>Missed questions to revisit</h2>
            </div>
            <button type="button" onClick={() => {
              setIsMissedDrawerOpen(false);
              setIsSettingsOpen(false);
              requestAnimationFrame(() => {
                cardRef.current?.focus({ preventScroll: true });
                cardRef.current?.scrollIntoView({ block: 'start' });
              });
            }}>Start review ({missedQuestions.length})</button>
            <button type="button" className="study-quiz-clear-missed" onClick={handleClearMissed}>
              Clear queue
            </button>
            <button type="button" className="study-quiz-drawer-close" onClick={() => setIsMissedDrawerOpen(false)} aria-label="Close missed review drawer">
              Close
            </button>
          </div>
          <div className="study-quiz-missed-list">
            {missedQuestions.length === 0 && (
              <p className="study-quiz-empty-drawer">No missed questions yet. Nice work.</p>
            )}
            {missedQuestions.slice(0, 8).map((question) => {
              const attempt = missedAttemptMap.get(question.id);

              return (
                <article key={question.id}>
                  <span>{categoryLabels[question.category]} / {difficultyLabels[question.difficulty]}</span>
                  <h3>{question.prompt}</h3>
                  {attempt && (
                    <p>
                      Your answer: <strong>{attempt.selectedAnswer}</strong>
                      <br />
                      Correct answer: <strong>{attempt.correctAnswer}</strong>
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </aside>
      )}
      <button
        type="button"
        className={`study-quiz-drawer-scrim ${isMissedDrawerOpen ? 'open' : ''}`}
        onClick={() => setIsMissedDrawerOpen(false)}
        aria-label="Close missed review drawer"
        tabIndex={-1}
      />

      {isLeaderboardOpen && (
        <div className="study-quiz-modal-backdrop" role="presentation" onClick={() => setIsLeaderboardOpen(false)}>
          <section className="study-quiz-leaderboard-modal" role="dialog" aria-modal="true" aria-labelledby="study-quiz-leaderboard-title" onClick={e => e.stopPropagation()}>
            <div className="study-quiz-modal-header">
              <div>
                <h2 id="study-quiz-leaderboard-title">Leaderboard</h2>
              </div>
              <button type="button" className="study-quiz-icon-button" onClick={() => setIsLeaderboardOpen(false)} aria-label="Close leaderboard">
                <FontAwesomeIcon icon={faXmarkCircle} />
              </button>
            </div>
            <div className="study-quiz-leaderboard-tabs" role="tablist" aria-label="Leaderboard scope">
              <button
                type="button"
                role="tab"
                aria-selected={leaderboardScope === 'weekly'}
                className={leaderboardScope === 'weekly' ? 'active' : ''}
                onClick={() => handleLeaderboardScopeChange('weekly')}
              >
                This week
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={leaderboardScope === 'allTime'}
                className={leaderboardScope === 'allTime' ? 'active' : ''}
                onClick={() => handleLeaderboardScopeChange('allTime')}
              >
                All time
              </button>
            </div>
            <p className="study-quiz-leaderboard-note">
              {leaderboardScope === 'weekly'
                ? 'Weekly rank counts saved quiz sessions from Monday through today.'
                : 'All-time rank counts every saved Study Quiz session.'}
            </p>
            {!user ? (
              <div className="study-quiz-leaderboard-auth">
                <p>Sign in to appear on the leaderboard.</p>
                <button type="button" onClick={() => navigate(buildAuthRedirectPath('/login', currentAuthRedirect))}>Sign in</button>
              </div>
            ) : leaderboardLoading ? (
              <ol className="study-quiz-leaderboard-list loading" aria-label="Loading leaderboard">
                {[1, 2, 3].map((item) => (
                  <li key={item} className="study-quiz-leaderboard-skeleton">
                    <span />
                    <strong />
                    <em />
                  </li>
                ))}
              </ol>
            ) : (
              <>
                <ol className="study-quiz-leaderboard-list">
                  {(leaderboardEntries ?? []).map((entry) => (
                    <li key={`${entry.rank}-${entry.displayName}`}>
                      <span>#{entry.rank}</span>
                      <strong>
                        {entry.displayName}
                        {(entry.attemptCount || entry.accuracyPercent !== undefined) && (
                          <small>
                            {entry.attemptCount ? `${entry.attemptCount} saved ${entry.attemptCount === 1 ? 'session' : 'sessions'}` : 'Saved sessions'}
                            {entry.accuracyPercent !== undefined && entry.accuracyPercent !== null ? ` | ${entry.accuracyPercent}% accuracy` : ''}
                          </small>
                        )}
                      </strong>
                      <em className="study-quiz-leaderboard-score" aria-label={`Score ${entry.score.toLocaleString()}`}>
                        <span>Score</span>
                        {entry.score.toLocaleString()}
                      </em>
                    </li>
                  ))}
                </ol>
                {leaderboardEntries?.length === 0 && (
                  <p className="study-quiz-leaderboard-empty">
                    {leaderboardScope === 'weekly'
                      ? 'No saved quiz sessions this week yet. Save a session to start the weekly board.'
                      : 'No saved quiz sessions yet. Save a session to start the leaderboard.'}
                  </p>
                )}
                {leaderboardUserRank && (
                  <div className="study-quiz-user-rank">
                    <span>Your rank</span>
                    <strong>
                      #{leaderboardUserRank.rank}
                      {(leaderboardUserRank.attemptCount || leaderboardUserRank.accuracyPercent !== undefined) && (
                        <small>
                          {leaderboardUserRank.attemptCount ? `${leaderboardUserRank.attemptCount} saved ${leaderboardUserRank.attemptCount === 1 ? 'session' : 'sessions'}` : 'Saved sessions'}
                          {leaderboardUserRank.accuracyPercent !== undefined && leaderboardUserRank.accuracyPercent !== null ? ` | ${leaderboardUserRank.accuracyPercent}% accuracy` : ''}
                        </small>
                      )}
                    </strong>
                    <em className="study-quiz-leaderboard-score" aria-label={`Score ${leaderboardUserRank.score.toLocaleString()}`}>
                      <span>Score</span>
                      {leaderboardUserRank.score.toLocaleString()}
                    </em>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

// Offered only when a set is finished or saved, never between questions.
function MockExamNext() {
  const access = useMockAccess();
  if (access === 'used') return null;
  return (
    <section className="study-quiz-updates study-quiz-mock-next" aria-labelledby="study-quiz-mock-title">
      <h2 id="study-quiz-mock-title">{access === 'open' ? 'Your mock exam is still open' : 'Ready for the full mock exam?'}</h2>
      {access !== 'open' && <p>
        100 timed questions, with your score by subject at the end. Allow 2 hours 30 minutes.
        {access === 'guest' && ' One free attempt with a free account.'}
      </p>}
      <Link className="lm-btn lm-btn--primary" to="/mock-exam">{mockExamLabel[access]}</Link>
    </section>
  );
}

const starterIds = [
  'mycology-012-dermatophytes-superficial-tissue',
  'parasitology-093-nit-versus-hair-cast',
  'bacteriology-191-mycoplasma-no-cell-wall',
  'mycobacteriology-013-acid-fast-cell-wall',
  'postanalytic-001-interim-report-purpose'
];
const starterQuestions = starterIds.map((id, i) => {
  const q = questionBank.find(item => item.id === id && item.status === 'published');
  if (!q) return null;
  const offset = [2, 1, 3, 0, 2][i] % q.choices.length;
  return { ...q, choices: [...q.choices.slice(offset), ...q.choices.slice(0, offset)] };
}).filter((q): q is NonNullable<typeof q> => !!q);

function StarterRound() {
  const storage = useStudyStorage();
  const { user } = useAuth();
  const access = useMockAccess();
  const [picks, setPicks] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(storage.getItem(starterKey) || '[]');
      if (Array.isArray(saved) && saved.every((v, i) => starterQuestions[i]?.choices.includes(v))) return saved;
    } catch { /* Fresh round */ }
    return [];
  });
  const [index, setIndex] = useState(picks.length);
  const [remaining, setRemaining] = useState(() => Math.max(0, GUEST_QUIZ_QUESTION_LIMIT -
    Math.max(getSavedNumber(GUEST_QUIZ_COUNT_STORAGE_KEY), getSavedQuizState(guestStudy)?.answeredIds?.length ?? 0)));
  const question = starterQuestions[index];
  const chosen = picks[index];
  const done = index === starterQuestions.length;
  const blocked = !user && !remaining && !chosen;
  const missed = starterQuestions.filter((q, i) => picks[i] && picks[i] !== q.answer);
  const category = missed.length ? benchAreaKey[missed[0].area] : 'all';
  const score = picks.length - missed.length;
  const feedback = useRef<HTMLDivElement>(null);
  function answer(choice: string) {
    if (chosen || blocked) return;
    logStudy(storage, question.id, benchAreaKey[question.area], choice === question.answer);
    const next = [...picks, choice];
    setPicks(next);
    if (!user) setRemaining(remaining - 1);
    try {
      storage.setItem(starterKey, JSON.stringify(next));
      if (!user) devicePreferences.setItem(GUEST_QUIZ_COUNT_STORAGE_KEY, String(GUEST_QUIZ_QUESTION_LIMIT - remaining + 1));
    } catch { /* Keep this tab usable. */ }
    if (index === 0) trackEvent('starter_first_answer');
    if (next.length === starterQuestions.length) trackEvent('starter_completed');
    const keyboard = document.activeElement?.matches('.starter-choice:focus-visible');
    requestAnimationFrame(() => {
      if (keyboard) feedback.current?.querySelector('strong')?.focus({ preventScroll: true });
      feedback.current?.scrollIntoView({ block: 'nearest' });
    });
  }
  return <main className="lm-starter">
    <Link to="/practice">← Practice by subject</Link>
    <section className="lm-panel">
      <span className="lm-kicker">Quick practice · Beginner</span>
      <div className="starter-track" aria-hidden="true">{starterIds.map((id,i) =>
        <span key={id} className={i < picks.length ? 'filled' : ''} />)}</div>
      {done || blocked ? <>
        <h1>{done ? 'You scored ' + score + ' out of 5' : 'You’ve used your 15 guest questions'}</h1>
        {done && <p>{missed.length ? 'Start your review with ' + missed[0].topic + '.' : 'All five correct. Try a mixed intermediate set next.'}</p>}
        {picks.map((pick,i) => {
          const q = starterQuestions[i];
          return <details key={q.id}>
            <summary>{pick === q.answer ? '✓ Correct' : 'Review'} · {categoryLabels[benchAreaKey[q.area]]}</summary>
            <p>{q.prompt}</p><p>Your answer · {pick}</p><strong>Correct answer · {q.answer}</strong><p>{q.explanation}</p>
          </details>;
        })}
        {done && access !== 'used' && <>
          <Link className="lm-btn lm-btn--primary" to="/mock-exam">{mockExamLabel[access]}</Link>
          {access !== 'open' && <p className="starter-mock-note">100 timed questions. Allow 2 hours 30 minutes.{!user && ' Free account required.'}</p>}
        </>}
        {!user && !done && <Link className="lm-btn lm-btn--primary" onClick={() => trackEvent('starter_registration_clicked')} to={buildAuthRedirectPath('/register', '/study-quiz?starter=1')}>Create a free account</Link>}
        {!blocked && <Link className="lm-btn lm-btn--secondary" onClick={() => trackEvent('starter_continue_clicked')} to={'/study-quiz?category=' + category + '&difficulty=' + (missed.length ? 'beginner' : 'intermediate')}>
          {missed.length ? 'Practice ' + categoryLabels[category] : 'Try intermediate questions'}</Link>}
        {!user && <p>{remaining} guest questions left. {done && <>
          <Link onClick={() => trackEvent('starter_registration_clicked')} to={buildAuthRedirectPath('/register', '/study-quiz?starter=1')}>Create a free account</Link> or </>}
          <Link to={buildAuthRedirectPath('/login', '/study-quiz?starter=1')}>{done ? 'sign in' : 'Sign in'}</Link>{done && ' to keep your progress.'}</p>}
        {done && <Link className="plan-shortcut" to="/study-plan">Set your exam countdown →</Link>}
      </> : <>
        <p>Question {index + 1} of 5 · {categoryLabels[benchAreaKey[question.area]]}</p>
        <h1>{question.prompt}</h1>
        {question.choices.map((choice,i) => <button key={choice} className={'starter-choice ' + (chosen && choice === question.answer ? 'right' : chosen === choice ? 'wrong' : '')}
          disabled={!!chosen} onClick={() => answer(choice)}><b>{String.fromCharCode(65+i)}</b>{choice}</button>)}
        {!chosen && !user && <small>{remaining} guest questions left, including this one.</small>}
        {chosen && <div ref={feedback} className="starter-feedback">
          <strong tabIndex={-1}>{chosen === question.answer ? 'Correct' : 'Correct answer · ' + question.answer}</strong>
          <p>{question.explanation}</p>
          <button className="lm-btn lm-btn--primary" onClick={() => { setIndex(index + 1); window.scrollTo(0,0); }}>
            {index === 4 ? 'See my results' : !user && !remaining ? 'Review my answers' : 'Next question'} →</button>
        </div>}
      </>}
    </section>
  </main>;
}

export default function QuizEntry(props: StudyQuizProps) {
  const location = useLocation();
  const { user } = useAuth();
  const owner = user?.id ?? 'guest';
  return !props.embedded && new URLSearchParams(location.search).get('starter') === '1' && starterQuestions.length === starterIds.length
    ? <StarterRound key={owner} /> : <StudyQuiz key={owner} {...props} />;
}
