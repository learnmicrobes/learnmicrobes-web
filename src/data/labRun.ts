export const freePerTopic = 3;

// Keep topic positions stable across releases. Paid media lives only in private storage.
export const isFreeRun = (position: number) => Number.isInteger(position) && position > 0 && position <= freePerTopic;

export const labRuns = [
  {
    atlas: 'optochin-test', atlasTitle: 'Optochin test',
    slug: 'sputum', number: '01', topic: 'Specimen collection', position: 1, name: 'Sputum culture', duration: '1:40',
    hook: 'Maya’s first case: a rejected sputum',
    question: 'Why would the lab reject a full cup?',
    why: 'A full cup may contain mostly saliva. For routine sputum culture, the lab needs a sample that represents the lower airways.',
    check: 'Which finding can suggest saliva contamination?',
    options: ['A full container', 'Many flat cells from the mouth', 'A label on the cup'], answer: 1,
    explanation: 'Many squamous epithelial cells can point to saliva in the sample. Volume alone cannot tell you where it came from.'
  }
];

export type LabEpisode = typeof labRuns[number];
export const runPath = (episode: LabEpisode) => '/lab-run/' + episode.slug;

