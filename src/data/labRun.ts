export const freePerTopic = 4;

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
  },
  {
    atlas: 'spot-indole', atlasTitle: 'Spot indole test',
    slug: 'urine', number: '02', topic: 'Specimen collection', position: 2, name: 'Urine culture', duration: '1:36',
    hook: 'A clean catch, and why the middle matters',
    question: 'Why collect the middle of the stream?',
    why: 'Skin near the urethra carries bacteria. Letting the first part of the stream go rinses them away, so the middle part better reflects what is in the bladder.',
    check: 'Several types of bacteria grew from one urine sample. What does that suggest?',
    options: ['It proves a urinary tract infection', 'Contamination is possible', 'It rules out an infection'], answer: 1,
    explanation: 'Mixed growth often points to contamination during collection. It does not prove or rule out a UTI, and a new sample may be needed.'
  },
  {
    atlas: 'coagulase-test', atlasTitle: 'Coagulase test',
    slug: 'blood', number: '03', topic: 'Specimen collection', position: 3, name: 'Blood culture', duration: '1:19',
    hook: 'Four bottles, and why one might not be enough',
    question: 'Why draw several bottles of blood?',
    why: 'Even in a serious infection, there may be very few bacteria in the blood. More blood raises the chance of catching them, and sets from separate draws help tell a true infection from skin contamination.',
    check: 'Only one bottle from one draw grows a common skin organism. What should Maya keep in mind?',
    options: ['A bloodstream infection is certain', 'Contamination is possible', 'The positive alert can be ignored'], answer: 1,
    explanation: 'A skin organism in a single bottle can be contamination, and the other draw helps decide. A positive bottle is never ignored: it still gets a Gram stain and a call, and Staphylococcus aureus in one bottle is not dismissed as a contaminant.'
  },
  {
    atlas: 'catalase-test', atlasTitle: 'Catalase test',
    slug: 'wound', number: '04', topic: 'Specimen collection', position: 4, name: 'Wound culture', duration: '0:48',
    hook: 'Two leg ulcers, two positive cultures',
    question: 'Does a positive wound culture mean infection?',
    why: 'Open wounds such as leg ulcers are often colonized: bacteria live on the surface without invading tissue. The care team reads the culture together with how the wound is changing.',
    check: 'Two leg ulcers both grow bacteria. Which finding raises more concern for infection?',
    options: ['A wound that is shrinking with less pain', 'Spreading redness and worse pain', 'A positive culture from both wounds'], answer: 1,
    explanation: 'Worsening signs at the wound point to infection. Bacteria alone can mean colonization, so a positive culture does not settle the question by itself.'
  }
];

export type LabEpisode = typeof labRuns[number];
export const runPath = (episode: LabEpisode) => '/lab-run/' + episode.slug;

