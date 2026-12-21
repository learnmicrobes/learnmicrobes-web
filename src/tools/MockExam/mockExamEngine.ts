import type { QuestionBankArea, QuestionBankDifficulty, QuestionBankItem } from '../../data/questionBank';

/**
 * The adaptive engine behind the mock exam, kept free of React so the
 * question-picking can be tested on its own.
 *
 * Format, modeled on the published description of the ASCP BOC microbiology
 * exam: 100 one-best-answer questions in 2 hours 30 minutes, delivered one at a
 * time. After a correct answer the next question is slightly harder; after a
 * miss, slightly easier. That is a running ability estimate, not a streak: one
 * miss nudges the level down a step, it never resets it.
 *
 * Nothing here reproduces ASCP's scoring. The result is percent correct, the
 * level reached and a per-area breakdown, never a 100-999 scaled score, which
 * would read as a pass prediction.
 */

export const MOCK_EXAM_LENGTH = 100;
export const MOCK_EXAM_SECONDS = 150 * 60;

export type MockRandom = () => number;

/**
 * Questions per area out of 100. The content guideline gives ranges:
 * bacteriology 45-55%, mycobacteriology/virology/parasitology/mycology 20-30%,
 * preanalytic 10-15%, laboratory operations 10-15%. The midpoints are used,
 * and the 25 specialty questions are split by how many published questions
 * each specialty has. Postanalytic stands in for laboratory operations until
 * the bank has QC, safety and regulation questions of its own.
 */
export const MOCK_EXAM_BLUEPRINT: Record<QuestionBankArea, number> = {
  'analytic-bacteriology': 50,
  'analytic-parasitology': 9,
  'analytic-mycology': 8,
  'analytic-mycobacteriology': 4,
  'analytic-virology': 4,
  'preanalytic-procedures': 12,
  'postanalytic-procedures': 13
};

export const MOCK_AREA_LABELS: Record<QuestionBankArea, string> = {
  'analytic-bacteriology': 'Bacteriology',
  'analytic-parasitology': 'Parasitology',
  'analytic-mycology': 'Mycology',
  'analytic-mycobacteriology': 'Mycobacteriology',
  'analytic-virology': 'Virology',
  'preanalytic-procedures': 'Preanalytic',
  'postanalytic-procedures': 'Lab operations and postanalytic'
};

export const MOCK_DIFFICULTY_LABELS: Record<QuestionBankDifficulty, string> = {
  beginner: 'Foundation',
  intermediate: 'Intermediate',
  advanced: 'Advanced'
};

// Where each label sits on the ability scale. The labels are author judgments,
// not calibrated values; answer data can replace them later.
const DIFFICULTY_LEVEL: Record<QuestionBankDifficulty, number> = {
  beginner: -1,
  intermediate: 0,
  advanced: 1
};

const ABILITY_STEP = 0.6;
const ABILITY_LIMIT = 2;

const areaOrder = Object.keys(MOCK_EXAM_BLUEPRINT) as QuestionBankArea[];

/**
 * Fits the blueprint to the questions that actually exist. An area with too
 * few questions gives its shortfall to the areas with the most spare
 * questions, so the exam is always full length when the bank allows it.
 */
export const planBlueprint = (
  pool: QuestionBankItem[],
  length: number = MOCK_EXAM_LENGTH
): Record<QuestionBankArea, number> => {
  const available = {} as Record<QuestionBankArea, number>;
  areaOrder.forEach((area) => {
    available[area] = pool.filter((question) => question.area === area).length;
  });

  const blueprintTotal = areaOrder.reduce((sum, area) => sum + MOCK_EXAM_BLUEPRINT[area], 0);
  const plan = {} as Record<QuestionBankArea, number>;
  areaOrder.forEach((area) => {
    const scaled = Math.round((MOCK_EXAM_BLUEPRINT[area] * length) / blueprintTotal);
    plan[area] = Math.min(scaled, available[area]);
  });

  let shortfall = length - areaOrder.reduce((sum, area) => sum + plan[area], 0);

  while (shortfall > 0) {
    const roomiest = areaOrder
      .filter((area) => available[area] > plan[area])
      .sort((a, b) => (available[b] - plan[b]) - (available[a] - plan[a]))[0];

    if (!roomiest) {
      break;
    }

    plan[roomiest] += 1;
    shortfall -= 1;
  }

  while (shortfall < 0) {
    const largest = areaOrder.slice().sort((a, b) => plan[b] - plan[a])[0];
    plan[largest] -= 1;
    shortfall += 1;
  }

  return plan;
};

export const shuffle = <T,>(items: T[], random: MockRandom): T[] => {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** One area per question slot, mixed so the areas arrive in no fixed order. */
export const buildSchedule = (
  plan: Record<QuestionBankArea, number>,
  random: MockRandom
): QuestionBankArea[] => {
  const slots: QuestionBankArea[] = [];
  areaOrder.forEach((area) => {
    for (let i = 0; i < plan[area]; i += 1) {
      slots.push(area);
    }
  });
  return shuffle(slots, random);
};

const probabilityCorrect = (ability: number, difficulty: QuestionBankDifficulty) => (
  1 / (1 + Math.exp(-(ability - DIFFICULTY_LEVEL[difficulty])))
);

/**
 * Moves the estimate toward the evidence. A right answer on a question the
 * learner was expected to miss moves it further than one they were expected to
 * get, which is what makes it a running estimate rather than a streak counter.
 */
export const updateAbility = (
  ability: number,
  difficulty: QuestionBankDifficulty,
  correct: boolean
): number => {
  const expected = probabilityCorrect(ability, difficulty);
  const next = ability + ABILITY_STEP * ((correct ? 1 : 0) - expected);
  return Math.max(-ABILITY_LIMIT, Math.min(ABILITY_LIMIT, next));
};

export const targetDifficulty = (ability: number): QuestionBankDifficulty => {
  if (ability <= -0.5) {
    return 'beginner';
  }
  if (ability >= 0.5) {
    return 'advanced';
  }
  return 'intermediate';
};

type PickOptions = {
  pool: QuestionBankItem[];
  area: QuestionBankArea;
  ability: number;
  usedIds: Set<string>;
  seenIds: Set<string>;
  random: MockRandom;
};

/**
 * The next question for a slot: in the slot's area, not already in this exam,
 * at the difficulty nearest the estimate, preferring questions the learner has
 * not met in an earlier attempt. Falls back to any area if the slot's area has
 * run dry, so the exam never stalls.
 */
export const pickQuestion = ({ pool, area, ability, usedIds, seenIds, random }: PickOptions): QuestionBankItem | null => {
  const target = DIFFICULTY_LEVEL[targetDifficulty(ability)];
  const unused = pool.filter((question) => !usedIds.has(question.id));
  const inArea = unused.filter((question) => question.area === area);
  const candidates = inArea.length > 0 ? inArea : unused;

  if (candidates.length === 0) {
    return null;
  }

  const rank = (question: QuestionBankItem) => (
    Math.abs(DIFFICULTY_LEVEL[question.difficulty] - target) * 10 + (seenIds.has(question.id) ? 1 : 0)
  );
  const best = Math.min(...candidates.map(rank));
  const shortlist = candidates.filter((question) => rank(question) === best);

  return shortlist[Math.floor(random() * shortlist.length)];
};

export type MockResponse = {
  id: string;
  area: QuestionBankArea;
  difficulty: QuestionBankDifficulty;
  choices: string[];
  selected: string | null;
  correct: boolean;
};

export type MockAreaResult = {
  area: QuestionBankArea;
  label: string;
  total: number;
  correct: number;
  percent: number;
};

export type MockSummary = {
  total: number;
  answered: number;
  correct: number;
  percent: number;
  levelReached: QuestionBankDifficulty;
  byArea: MockAreaResult[];
  byDifficulty: Record<QuestionBankDifficulty, number>;
  weakAreas: string[];
};

const WEAK_AREA_PERCENT = 70;

/**
 * Scores the exam out of its full length, so a question left unanswered when
 * time runs out counts as missed, the same as on a timed exam.
 */
export const summarizeExam = (
  responses: MockResponse[],
  ability: number,
  length: number = MOCK_EXAM_LENGTH
): MockSummary => {
  const answered = responses.filter((response) => response.selected !== null);
  const correct = answered.filter((response) => response.correct).length;

  const byArea = areaOrder
    .map((area) => {
      const inArea = answered.filter((response) => response.area === area);
      const areaCorrect = inArea.filter((response) => response.correct).length;
      return {
        area,
        label: MOCK_AREA_LABELS[area],
        total: inArea.length,
        correct: areaCorrect,
        percent: inArea.length > 0 ? Math.round((areaCorrect / inArea.length) * 100) : 0
      };
    })
    .filter((result) => result.total > 0);

  const byDifficulty = { beginner: 0, intermediate: 0, advanced: 0 } as Record<QuestionBankDifficulty, number>;
  answered.forEach((response) => {
    byDifficulty[response.difficulty] += 1;
  });

  return {
    total: length,
    answered: answered.length,
    correct,
    percent: Math.round((correct / length) * 100),
    levelReached: targetDifficulty(ability),
    byArea,
    byDifficulty,
    weakAreas: byArea.filter((result) => result.percent < WEAK_AREA_PERCENT).map((result) => result.label)
  };
};

/**
 * Changes an answer during the end-of-exam review. The question, its slot and
 * difficulty stay as served, and the ability estimate is not replayed, so the
 * questions that followed are not re-picked. Only the score uses the new answer.
 */
export const reviseAnswer = (
  responses: MockResponse[],
  id: string,
  selected: string,
  correctAnswer: string
): MockResponse[] => responses.map((response) => (
  response.id === id ? { ...response, selected, correct: selected === correctAnswer } : response
));

export const toggleFlag = (flagged: string[], id: string): string[] => (
  flagged.includes(id) ? flagged.filter((flaggedId) => flaggedId !== id) : [...flagged, id]
);
