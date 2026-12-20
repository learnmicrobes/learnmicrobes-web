// Access is set by hand on every released episode. Anything not marked 'free'
// plays only with an Exam Pass, from the private lab-run-premium bucket.
// A 'pass' episode's MP4 must never be in public/ or scripts/assemble-lab-run.cjs.
export type LabAccess = 'free' | 'pass';

// A season groups episodes on the library page. Add the next season here and
// give its episodes the matching `season` number; the page needs no other change.
export type LabSeason = { number: number; title: string; blurb: string };

export const labSeasons: LabSeason[] = [
  { number: 1, title: 'Specimen Collection', blurb: 'Follow Maya through the first steps of a microbiology case.' },
  { number: 2, title: 'Microbe Workshops', blurb: 'Meet the characters behind the organisms and discover what each clue means.' }
];

type EpisodeBase = {
  slug: string;
  season: number;
  /** Order inside the season, from 1. */
  position: number;
  /** Organism or specimen name. Shown first. */
  name: string;
  /** True when `name` is a genus or species, so it is set in italics. */
  organism?: boolean;
  /** Story title of a Microbe Workshops episode, shown under the name. */
  story?: string;
  question: string;
  /** True once the dedicated card art is at public/lab-run/thumbs/<slug>.webp. */
  thumb?: boolean;
};

export type UpcomingEpisode = EpisodeBase & { released?: false };

export type LabEpisode = EpisodeBase & {
  released: true;
  access: LabAccess;
  /** Kept for older links and the topic grouping in search. */
  number: string; topic: string; duration: string; hook: string;
  atlas: string; atlasTitle: string;
  /** True once the 9:16 player cover is at public/lab-run/posters/<slug>.webp. */
  poster?: boolean;
  why: string; check: string; options: string[]; answer: number; explanation: string;
};

export const labRuns: LabEpisode[] = [
  {
    atlas: 'optochin-test', atlasTitle: 'Optochin test',
    released: true, access: 'free', season: 1, slug: 'sputum', number: '01', topic: 'Specimen collection', position: 1, name: 'Sputum culture', duration: '1:40',
    hook: 'Maya’s first case: a rejected sputum',
    question: 'Why would the lab reject a full cup?',
    why: 'A full cup may contain mostly saliva. For routine sputum culture, the lab needs a sample that represents the lower airways.',
    check: 'Which finding can suggest saliva contamination?',
    options: ['A full container', 'Many flat cells from the mouth', 'A label on the cup'], answer: 1,
    explanation: 'Many squamous epithelial cells can point to saliva in the sample. Volume alone cannot tell you where it came from.'
  },
  {
    atlas: 'spot-indole', atlasTitle: 'Spot indole test',
    released: true, access: 'free', season: 1, slug: 'urine', number: '02', topic: 'Specimen collection', position: 2, name: 'Urine culture', duration: '1:36',
    hook: 'A clean catch, and why the middle matters',
    question: 'Why collect the middle of the stream?',
    why: 'Skin near the urethra carries bacteria. Letting the first part of the stream go rinses them away, so the middle part better reflects what is in the bladder.',
    check: 'Several types of bacteria grew from one urine sample. What does that suggest?',
    options: ['It proves a urinary tract infection', 'Contamination is possible', 'It rules out an infection'], answer: 1,
    explanation: 'Mixed growth often points to contamination during collection. It does not prove or rule out a UTI, and a new sample may be needed.'
  },
  {
    atlas: 'coagulase-test', atlasTitle: 'Coagulase test',
    released: true, access: 'free', season: 1, slug: 'blood', number: '03', topic: 'Specimen collection', position: 3, name: 'Blood culture', duration: '1:19',
    hook: 'Four bottles, and why one might not be enough',
    question: 'Why draw several bottles of blood?',
    why: 'Even in a serious infection, there may be very few bacteria in the blood. More blood raises the chance of catching them, and sets from separate draws help tell a true infection from skin contamination.',
    check: 'Only one bottle from one draw grows a common skin organism. What should Maya keep in mind?',
    options: ['A bloodstream infection is certain', 'Contamination is possible', 'The positive alert can be ignored'], answer: 1,
    explanation: 'A skin organism in a single bottle can be contamination, and the other draw helps decide. A positive bottle is never ignored: it still gets a Gram stain and a call, and Staphylococcus aureus in one bottle is not dismissed as a contaminant.'
  },
  {
    atlas: 'catalase-test', atlasTitle: 'Catalase test',
    released: true, access: 'free', season: 1, slug: 'wound', number: '04', topic: 'Specimen collection', position: 4, name: 'Wound culture', duration: '0:48',
    hook: 'Two leg ulcers, two positive cultures',
    question: 'Does a positive wound culture mean infection?',
    why: 'Open wounds such as leg ulcers are often colonized: bacteria live on the surface without invading tissue. The care team reads the culture together with how the wound is changing.',
    check: 'Two leg ulcers both grow bacteria. Which finding raises more concern for infection?',
    options: ['A wound that is shrinking with less pain', 'Spreading redness and worse pain', 'A positive culture from both wounds'], answer: 1,
    explanation: 'Worsening signs at the wound point to infection. Bacteria alone can mean colonization, so a positive culture does not settle the question by itself.'
  }
];

// Shown as "Coming soon" cards only: no page, no video, no search entry.
// The art is cut from each finished video and shown as is.
export const upcomingRuns: UpcomingEpisode[] = [
  { season: 1, position: 5, slug: 'stool', name: 'Stool culture', question: 'What is the lab looking for in a stool sample?' },
  { season: 2, position: 1, slug: 'staphylococcus-aureus', name: 'Staphylococcus aureus', organism: true, story: 'The Golden Workshop', question: 'A bike mechanic’s small bump turns into an abscess.' },
  { season: 2, position: 2, slug: 'staphylococcus-epidermidis', name: 'Staphylococcus epidermidis', organism: true, story: 'The Moonlit Workshop', question: 'A fever, an IV line, and a skin organism in the blood.' },
  { season: 2, position: 3, slug: 'staphylococcus-saprophyticus', name: 'Staphylococcus saprophyticus', organism: true, story: 'The Canal Courier', question: 'Why does the source of a urine sample matter?' }
];

export type AnyEpisode = LabEpisode | UpcomingEpisode;

/** Every episode of a season in watch order, released and upcoming together. */
export const seasonEpisodes = (season: number): AnyEpisode[] =>
  [...labRuns, ...upcomingRuns].filter(e => e.season === season).sort((a, b) => a.position - b.position);

export const isFree = (episode: LabEpisode) => episode.access === 'free';
export const runPath = (episode: LabEpisode) => '/lab-run/' + episode.slug;
export const thumbSrc = (episode: AnyEpisode) => '/lab-run/' + (episode.thumb ? 'thumbs/' : '') + episode.slug + '.webp';
export const posterSrc = (episode: LabEpisode) => episode.poster ? '/lab-run/posters/' + episode.slug + '.webp' : undefined;

