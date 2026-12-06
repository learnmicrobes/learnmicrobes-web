import { questionBank, type QuestionBankArea, type QuestionBankItem } from './questionBank';
import { learnIndex, visualIndex } from './contentIndex.generated';
import { getDailyRotation, type PoolKey } from './dailyRotation';

/**
 * The question of the day, and the page it sends the reader into.
 *
 * This module touches the question bank, so it must only ever be imported by a
 * lazily loaded page. The date and subject maths lives in dailyRotation.ts,
 * which the app shell can import without the bank coming with it.
 */

const POOL_AREAS: Record<PoolKey, QuestionBankArea[]> = {
  bacteriology: ['analytic-bacteriology'],
  parasitology: ['analytic-parasitology'],
  mycology: ['analytic-mycology'],
  virology: ['analytic-virology'],
  mycobacteriology: ['analytic-mycobacteriology'],
  procedures: ['preanalytic-procedures', 'postanalytic-procedures']
};

// Small deterministic PRNG. The shuffle must give the same order on every device
// and every build, so Math.random is not an option.
const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const shuffle = <T,>(items: T[], seed: number) => {
  const next = mulberry32(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const hashString = (value: string) => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

let poolCache: Record<PoolKey, QuestionBankItem[]> | null = null;

const getPools = () => {
  if (poolCache) {
    return poolCache;
  }
  const published = questionBank.filter((item) => item.status === 'published');
  const pools = {} as Record<PoolKey, QuestionBankItem[]>;
  (Object.keys(POOL_AREAS) as PoolKey[]).forEach((key, index) => {
    const items = published
      .filter((item) => POOL_AREAS[key].includes(item.area))
      // Stable base order, so the shuffle does not depend on how the bank file is sorted.
      .sort((a, b) => a.id.localeCompare(b.id));
    pools[key] = shuffle(items, 0x5eed + index * 7919);
  });
  poolCache = pools;
  return pools;
};

export type DailyRelatedLink = {
  path: string;
  title: string;
  kind: 'Bench card' | 'Learn topic';
};

/**
 * Which page a question sends the reader to.
 *
 * Exact strings only, never text matching. A scored matcher was built here
 * first and had to be thrown away: weighting words by rarity got 96% of days a
 * link, but among them it sent a blood-culture collection question to a scabies
 * skin scraping (on the word "skin") and a Nocardia question to a
 * Cryptosporidium card (both pages mention modified acid-fast staining).
 * Tightening it to clear those out dropped coverage to 46%.
 *
 * learnAtlasLinks.ts already carries this exact warning for the same reason:
 * guessing once put MRS Broth on the MRSA page and TSI on Rickettsia. A wrong
 * link on a page whose job is to be trusted at the bench costs more than a
 * general one.
 *
 * So: a hand-checked override where the mapping is unambiguous, and the
 * discipline's own overview page otherwise. That is never wrong, only broad.
 * To make a day more specific, add its topic here — the test asserts every slug
 * on the right resolves to a real page.
 */
const PAGE_BY_TOPIC: Readonly<Record<string, string>> = {
  'Dimorphic fungi': '/visuals/tissue-yeast-size-comparison',
  'Dermatophyte identification': '/visuals/dermatophyte-comparison',
  'Malaria species recognition': '/visuals/plasmodium-species-comparison',
  'Yeast identification': '/learn/yeasts',
  'Yeast-like fungi': '/visuals/arthroconidia-comparison-geotrichum-coccidioides-trichosporon',
  'Antimicrobial susceptibility testing': '/learn/antimicrobial-susceptibility-testing',
  'Mucorales identification': '/visuals/mucorales-genus-comparison',
  'Free-living amoebae': '/visuals/free-living-amoebae-naegleria-acanthamoeba',
  'Microsporidia detection': '/visuals/microsporidia-modified-trichrome',
  'Enteric tube reactions': '/visuals/tsi-test'
};

/** Where a question goes when its topic has no entry above. Broad, but always right. */
const PAGE_BY_AREA: Readonly<Record<QuestionBankArea, string>> = {
  'analytic-bacteriology': '/learn/bacterial-identification-principles',
  'analytic-parasitology': '/learn/parasitology-overview',
  'analytic-mycology': '/learn/mycology-overview',
  'analytic-virology': '/learn/virology-overview',
  'analytic-mycobacteriology': '/learn/mycobacteria-actinomycetes',
  'preanalytic-procedures': '/learn/clinical-microbiology',
  'postanalytic-procedures': '/learn/quality-control-reporting-basics'
};

const describePath = (path: string): DailyRelatedLink | null => {
  const visualSlug = path.match(/^\/visuals\/(.+)$/)?.[1];
  if (visualSlug) {
    const page = visualIndex.find((entry) => entry.slug === visualSlug);
    return page ? { path, title: page.title, kind: 'Bench card' } : null;
  }
  const learnSlug = path.match(/^\/learn\/(.+)$/)?.[1];
  const topic = learnSlug ? learnIndex.find((entry) => entry.slug === learnSlug) : undefined;
  return topic ? { path, title: topic.title, kind: 'Learn topic' } : null;
};

export const findRelatedLink = (question: QuestionBankItem): DailyRelatedLink | null =>
  describePath(PAGE_BY_TOPIC[question.topic] ?? PAGE_BY_AREA[question.area]);

/** Every page these tables point at, for the test that keeps them honest. */
export const relatedLinkTargets = () => [
  ...Object.values(PAGE_BY_TOPIC),
  ...Object.values(PAGE_BY_AREA)
];

export type DailyQuestion = {
  dateStamp: string;
  pool: PoolKey;
  poolLabel: string;
  question: QuestionBankItem;
  /**
   * Shuffled for display. The bank stores the correct answer first in 420 of its
   * 460 published questions, so an unshuffled daily question is answerable
   * without reading it. The shuffle is seeded from the date and the question id
   * rather than Math.random, because the lettering has to survive a reload and
   * match whatever order the question was posted in.
   */
  choices: string[];
  answerIndex: number;
  related: DailyRelatedLink | null;
};

export const getDailyQuestion = (dateStamp: string): DailyQuestion => {
  const { pool, poolLabel, occurrence } = getDailyRotation(dateStamp);
  const items = getPools()[pool];
  const question = items[((occurrence % items.length) + items.length) % items.length];
  const choices = shuffle(question.choices, hashString(`${dateStamp}:${question.id}`));

  return {
    dateStamp,
    pool,
    poolLabel,
    question,
    choices,
    answerIndex: choices.indexOf(question.answer),
    related: findRelatedLink(question)
  };
};
