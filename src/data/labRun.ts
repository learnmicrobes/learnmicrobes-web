// Access is set by hand on every released episode. Anything not marked 'free'
// plays only with an Exam Pass, from the private lab-run-premium bucket.
// A 'pass' episode's MP4 must never be in public/ or scripts/assemble-lab-run.cjs.
export type LabAccess = 'free' | 'pass';

// A season groups episodes on the library page. Add the next season here and
// give its episodes the matching `season` number; the page needs no other change.
export type LabSeason = { number: number; title: string; blurb: string; practice: { category: string; label: string } };

export const labSeasons: LabSeason[] = [
  { number: 1, title: 'Specimen Collection', blurb: 'Follow Maya through the first steps of a microbiology case.', practice: { category: 'preanalytics', label: 'Practice specimen questions' } },
  { number: 2, title: 'Microbe Workshops', blurb: 'Meet the characters behind the organisms and discover what each clue means.', practice: { category: 'organism-id', label: 'Practice organism ID questions' } }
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
  /** Finished but not live yet: shown as a Coming soon card, with no page or video. */
  hold?: boolean;
  access: LabAccess;
  /** Kept for older links and the topic grouping in search. */
  number: string; topic: string; duration: string; hook: string;
  atlas: string; atlasTitle: string;
  /** True once the 9:16 player cover is at public/lab-run/posters/<slug>.webp. */
  poster?: boolean;
  why: string; check: string; options: string[]; answer: number; explanation: string;
};

const allRuns: LabEpisode[] = [
  {
    atlas: 'optochin-test', atlasTitle: 'Optochin test',
    released: true, access: 'free', season: 1, thumb: true, poster: true, slug: 'sputum', number: '01', topic: 'Specimen collection', position: 1, name: 'Sputum culture', duration: '1:40',
    hook: 'Maya’s first case: a rejected sputum',
    question: 'Why would the lab reject a full cup?',
    why: 'A full cup may contain mostly saliva. For routine sputum culture, the lab needs a sample that represents the lower airways.',
    check: 'Which finding can suggest saliva contamination?',
    options: ['A full container', 'Many flat cells from the mouth', 'A label on the cup'], answer: 1,
    explanation: 'Many squamous epithelial cells can point to saliva in the sample. Volume alone cannot tell you where it came from.'
  },
  {
    atlas: 'spot-indole', atlasTitle: 'Spot indole test',
    released: true, access: 'free', season: 1, thumb: true, poster: true, slug: 'urine', number: '02', topic: 'Specimen collection', position: 2, name: 'Urine culture', duration: '1:36',
    hook: 'A clean catch, and why the middle matters',
    question: 'Why collect the middle of the stream?',
    why: 'Skin near the urethra carries bacteria. Letting the first part of the stream go rinses them away, so the middle part better reflects what is in the bladder.',
    check: 'Several types of bacteria grew from one urine sample. What does that suggest?',
    options: ['It proves a urinary tract infection', 'Contamination is possible', 'It rules out an infection'], answer: 1,
    explanation: 'Mixed growth often points to contamination during collection. It does not prove or rule out a UTI, and a new sample may be needed.'
  },
  {
    atlas: 'coagulase-test', atlasTitle: 'Coagulase test',
    released: true, access: 'free', season: 1, thumb: true, poster: true, slug: 'blood', number: '03', topic: 'Specimen collection', position: 3, name: 'Blood culture', duration: '1:19',
    hook: 'Four bottles, and why one might not be enough',
    question: 'Why draw several bottles of blood?',
    why: 'Even in a serious infection, there may be very few bacteria in the blood. More blood raises the chance of catching them, and sets from separate draws help tell a true infection from skin contamination.',
    check: 'Only one bottle from one draw grows a common skin organism. What should Maya keep in mind?',
    options: ['A bloodstream infection is certain', 'Contamination is possible', 'The positive alert can be ignored'], answer: 1,
    explanation: 'A skin organism in a single bottle can be contamination, and the other draw helps decide. A positive bottle is never ignored: it still gets a Gram stain and a call, and Staphylococcus aureus in one bottle is not dismissed as a contaminant.'
  },
  {
    atlas: 'catalase-test', atlasTitle: 'Catalase test',
    released: true, access: 'free', season: 1, thumb: true, poster: true, slug: 'wound', number: '04', topic: 'Specimen collection', position: 4, name: 'Wound culture', duration: '0:48',
    hook: 'Two leg ulcers, two positive cultures',
    question: 'Does a positive wound culture mean infection?',
    why: 'Open wounds such as leg ulcers are often colonized: bacteria live on the surface without invading tissue. The care team reads the culture together with how the wound is changing.',
    check: 'Two leg ulcers both grow bacteria. Which finding raises more concern for infection?',
    options: ['A wound that is shrinking with less pain', 'Spreading redness and worse pain', 'A positive culture from both wounds'], answer: 1,
    explanation: 'Worsening signs at the wound point to infection. Bacteria alone can mean colonization, so a positive culture does not settle the question by itself.'
  },
  {
    released: true, access: 'free', season: 1, thumb: true, poster: true, slug: 'stool', number: '05', topic: 'Specimen collection', position: 5, name: 'Stool culture', duration: '1:53',
    atlas: 'tsi-test', atlasTitle: 'TSI test',
    hook: 'A stool sample with no collection time',
    question: 'Why does the collection time matter?',
    why: 'Collection time is when the sample was taken. Receipt time is when it reached the lab. They are two different events, and delays between them can change which bacteria the lab recovers.',
    check: 'The collection time is missing from a stool sample. What should Maya do?',
    options: ['Use the time the lab received it', 'Verify it, or follow lab policy', 'Leave the field blank'], answer: 1,
    explanation: 'Receipt time is not collection time. Maya confirms the real time with the clinic. If nobody can confirm it, she follows the lab’s policy for missing information. She never guesses.'
  },
  {
    released: true, access: 'free', season: 1, thumb: true, poster: true, slug: 'csf', number: '06', topic: 'Specimen collection', position: 6, name: 'CSF culture', duration: '2:08',
    atlas: 'cryptococcus-neoformans-capsule', atlasTitle: 'Cryptococcus neoformans capsule',
    hook: 'A midnight call and a clear tube of spinal fluid',
    question: 'Can clear spinal fluid rule out meningitis?',
    why: 'No. Spinal fluid can look clear even with meningitis. Suspected meningitis is a medical emergency, so the CSF culture is handled first and the team is alerted right away.',
    check: 'Two orders arrive: a routine one and a CSF culture for suspected meningitis. Which comes first?',
    options: ['The routine order, since it arrived first', 'The CSF culture', 'Whichever is quicker to finish'], answer: 1,
    explanation: 'Suspected meningitis cannot wait. A clear appearance describes what Maya sees, but it cannot tell her what is causing the symptoms.'
  },
  {
    released: true, access: 'free', season: 2, thumb: true, poster: true, slug: 'staphylococcus-aureus', number: '01', topic: 'Microbe workshops', position: 1,
    name: 'Staphylococcus aureus', organism: true, story: 'The Golden Workshop', duration: '5:31',
    atlas: 'coagulase-test', atlasTitle: 'Coagulase test',
    hook: 'A bike mechanic’s small bump turns into an abscess',
    question: 'What do clusters and a coagulase plus tell Maya?',
    why: 'Gram-positive cocci in clusters point to Staphylococcus, but several species share that look. Staphylococcus aureus is usually coagulase positive, which helps separate it from the others.',
    check: 'An abscess sample shows Gram-positive cocci in clusters. What can Maya say so far?',
    options: ['It proves Staphylococcus aureus', 'It suggests a Staphylococcus', 'It rules out a skin infection'], answer: 1,
    explanation: 'Clusters are a clue to the group, not proof of the species. The coagulase result and the final lab identification name the organism.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'staphylococcus-epidermidis', number: '02', topic: 'Microbe workshops', position: 2,
    name: 'Staphylococcus epidermidis', organism: true, story: 'The Moonlit Workshop', duration: '5:22',
    atlas: 'coagulase-test', atlasTitle: 'Coagulase test',
    hook: 'A fever, an IV line, and a skin organism in the blood',
    question: 'Is a skin organism in a blood culture always contamination?',
    why: 'Staphylococcus epidermidis lives on skin, so it can enter a sample during collection. It can also cause real infection, especially on catheters and implanted devices, where it can form a biofilm. Separate blood culture sets and the patient’s condition help the team decide.',
    check: 'Which pair of clues fits Staphylococcus epidermidis?',
    options: ['Coagulase positive, novobiocin susceptible', 'Coagulase negative, novobiocin susceptible', 'Coagulase negative, novobiocin resistant'], answer: 1,
    explanation: 'Epi gets a minus at the coagulase press and an S on the novobiocin ticket. Coagulase negative with novobiocin resistant points to S. saprophyticus instead.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'staphylococcus-saprophyticus', number: '03', topic: 'Microbe workshops', position: 3,
    name: 'Staphylococcus saprophyticus', organism: true, story: 'The Canal Courier', duration: '5:25',
    atlas: 'coagulase-test', atlasTitle: 'Coagulase test',
    hook: 'A burning urge and a ticket marked R',
    question: 'How does Maya tell Saff from Epi?',
    why: 'Both are coagulase-negative staphylococci. Staphylococcus saprophyticus is usually novobiocin resistant, and Staphylococcus epidermidis is usually susceptible. Saprophyticus is a known cause of urinary tract infections, especially in young women.',
    check: 'A coagulase-negative staph from a urine culture is novobiocin resistant. Which organism comes to mind?',
    options: ['Staphylococcus epidermidis', 'Staphylococcus saprophyticus', 'Staphylococcus aureus'], answer: 1,
    explanation: 'Coagulase negative with novobiocin resistance fits S. saprophyticus. It is a typical pattern, so the lab still confirms the identification.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'streptococcus-pyogenes', number: '04', topic: 'Microbe workshops', position: 4,
    name: 'Streptococcus pyogenes', organism: true, story: 'The Crimson Chain', duration: '7:19',
    atlas: 'bacitracin-susceptibility', atlasTitle: 'Bacitracin susceptibility',
    hook: 'A sore throat and a broken purple chain',
    question: 'Which clues point to Group A Strep?',
    why: 'Gram-positive cocci in chains that are catalase negative point to Streptococcus. Beta hemolysis narrows the field, and the Group A antigen names the group. Bacitracin susceptibility and a positive PYR are classic supporting clues.',
    check: 'A beta-hemolytic streptococcus is PYR positive. Is that enough to call it Group A Strep?',
    options: ['Yes, PYR positive proves Group A', 'No, PYR is shared with Enterococcus', 'Yes, every beta-hemolytic strep is Group A'], answer: 1,
    explanation: 'PYR is a useful clue, but Enterococcus can be positive too, and other groups can be beta hemolytic. The Group A antigen result identifies the group.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'streptococcus-agalactiae', number: '05', topic: 'Microbe workshops', position: 5,
    name: 'Streptococcus agalactiae', organism: true, story: 'The Missing Star', duration: '5:03',
    atlas: 'camp-test', atlasTitle: 'CAMP test',
    hook: 'A positive pregnancy screen and a missing star',
    question: 'Does a positive Group B Strep screen mean the baby is sick?',
    why: 'No. A positive screen means the bacteria are present, which is called carriage. It lets the care team plan antibiotics during labor, which lowers the baby’s risk of early-onset disease.',
    check: 'Which pair of results fits Group B Strep?',
    options: ['CAMP positive, hippurate positive', 'CAMP negative, hippurate positive', 'Bacitracin susceptible, PYR positive'], answer: 0,
    explanation: 'Group B Strep is typically CAMP positive, with an arrowhead of enhanced hemolysis, and hippurate positive. Bacitracin susceptible and PYR positive are Group A clues.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'streptococcus-pneumoniae', number: '06', topic: 'Microbe workshops', position: 6,
    name: 'Streptococcus pneumoniae', organism: true, story: 'The Silent Lighthouse', duration: '5:21',
    atlas: 'optochin-test', atlasTitle: 'Optochin test',
    hook: 'A fever, a cough, and a lighthouse with one note',
    question: 'How do you tell pneumococcus from other green streptococci?',
    why: 'Streptococcus pneumoniae shows lancet-shaped Gram-positive diplococci and alpha hemolysis, but viridans streptococci can be alpha hemolytic too. Pneumococcus is usually optochin susceptible and bile soluble.',
    check: 'An alpha-hemolytic streptococcus is optochin susceptible and bile soluble. Which organism fits?',
    options: ['Streptococcus pneumoniae', 'Viridans group streptococci', 'Streptococcus pyogenes'], answer: 0,
    explanation: 'Optochin susceptibility and bile solubility are typical of pneumococcus. Viridans streptococci are usually optochin resistant and bile insoluble.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'viridans-streptococci', number: '07', topic: 'Microbe workshops', position: 7,
    name: 'Viridans streptococci', story: 'The Second Green Light', duration: '5:59',
    atlas: 'bile-solubility', atlasTitle: 'Bile solubility',
    hook: 'Two weeks of fever and a damaged heart valve',
    question: 'Why does a mouth organism matter in a blood culture?',
    why: 'Viridans streptococci normally live in the mouth. In the bloodstream, especially with a damaged heart valve, they can cause infective endocarditis, so the care team looks closer.',
    check: 'Which pattern fits viridans streptococci?',
    options: ['Optochin resistant, bile insoluble', 'Optochin susceptible, bile soluble', 'Beta hemolytic, Group A antigen'], answer: 0,
    explanation: 'Viridans streptococci are typically optochin resistant and bile insoluble, the opposite of pneumococcus. Exceptions exist, so the lab reads the full report.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'enterococcus', number: '08', topic: 'Microbe workshops', position: 8,
    name: 'Enterococcus', organism: true, story: 'The Password at the Gate', duration: '5:16',
    atlas: 'bile-esculin', atlasTitle: 'Bile esculin',
    hook: 'A VRE screen in a patient who feels fine',
    question: 'Does a positive VRE screen mean infection?',
    why: 'No. VRE means vancomycin-resistant enterococci. A screen can find bacteria someone carries without being sick, which is called colonization. Whether there is an infection depends on symptoms and clinical findings.',
    check: 'Which set of clues fits Enterococcus?',
    options: ['Bile esculin positive and salt tolerant', 'Catalase positive and coagulase positive', 'Optochin susceptible and bile soluble'], answer: 0,
    explanation: 'Enterococci are bile esculin positive and grow in high salt. They are also PYR positive, a clue they share with Group A Strep.'
  },
  {
    released: true, access: 'pass', season: 2, thumb: true, poster: true, slug: 'micrococcus', number: '09', topic: 'Microbe workshops', position: 9,
    name: 'Micrococcus', organism: true, story: 'The Four-Bead Mystery', duration: '5:00',
    atlas: 'microdase-test', atlasTitle: 'Microdase test',
    hook: 'Four purple beads and a stopped watch',
    question: 'What does Micrococcus in a blood culture usually mean?',
    why: 'Micrococcus lives on healthy skin, so finding it in a blood culture often raises the question of contamination. True bloodstream infections are uncommon but do happen, especially with weakened immune defenses or an indwelling catheter.',
    check: 'Gram-positive cocci in tetrads grow as yellow colonies. Which genus fits best?',
    options: ['Micrococcus', 'Streptococcus', 'Enterococcus'], answer: 0,
    explanation: 'Tetrads and yellow colonies, as with Micrococcus luteus, point to Micrococcus. Like Staphylococcus it is usually catalase positive, so the arrangement helps tell them apart.'
  }
];

// Shown as "Coming soon" cards only: no page, no video, no search entry.
// Exam Pass episodes stay on hold until their videos are in the private
// lab-run-premium bucket. Remove `hold` to release one.
export const labRuns: LabEpisode[] = allRuns.filter(e => !e.hold);
export const upcomingRuns: UpcomingEpisode[] = allRuns.filter(e => e.hold)
  .map(({season, position, slug, name, organism, story, question, thumb}) =>
    ({season, position, slug, name, organism, story, question, thumb}));

export type AnyEpisode = LabEpisode | UpcomingEpisode;

/** Every episode of a season in watch order, released and upcoming together. */
export const seasonEpisodes = (season: number): AnyEpisode[] =>
  [...labRuns, ...upcomingRuns].filter(e => e.season === season).sort((a, b) => a.position - b.position);

export const isFree = (episode: LabEpisode) => episode.access === 'free';
export const runPath = (episode: LabEpisode) => '/lab-run/' + episode.slug;
// Bump when artwork files are replaced so browsers and the service worker fetch the new image.
const ART_VERSION = '3';
export const thumbSrc = (episode: AnyEpisode) => '/lab-run/' + (episode.thumb ? 'thumbs/' : '') + episode.slug + '.webp?v=' + ART_VERSION;
export const posterSrc = (episode: LabEpisode) => episode.poster ? '/lab-run/posters/' + episode.slug + '.webp?v=' + ART_VERSION : undefined;

