import { isFree, LabEpisode, labRuns, labSeasons, runPath } from './labRun';

const specimenTopics: Record<string, string> = {
  sputum: 'respiratory-specimen-quality',
  urine: 'urine-culture-basics',
  blood: 'blood-cultures-and-sterile-fluids',
  csf: 'blood-cultures-and-sterile-fluids',
  stool: 'specimen-collection-transport',
  wound: 'specimen-collection-transport'
};

export function episodeStudy(e: LabEpisode) {
  if (e.season === 1 && specimenTopics[e.slug]) {
    return { topic: specimenTopics[e.slug], guide: 'specimens', label: 'Specimen collection' };
  }
  if (e.season === 2) {
    const staph = e.slug.startsWith('staphylococcus-') || e.slug === 'micrococcus';
    const group = staph ? 'staphylococcus-micrococcus' : 'streptococcus-enterococcus';
    return { topic: group, guide: group, label: staph ? 'Staphylococcus and Micrococcus' : 'Streptococcus and Enterococcus' };
  }
  if (e.season === 3) {
    return { topic: 'enterobacterales', guide: 'enterics', label: 'Enterobacterales' };
  }
  return undefined;
}

// Recommend one released episode per topic. Prefer a free example when available.
export function studyLinks(kind: 'guide' | 'topic', slug: string) {
  const matches = labRuns.filter(e => episodeStudy(e)?.[kind] === slug);
  const episode = matches.find(isFree) ?? matches[0];
  if (!episode) return [];
  const practice = labSeasons.find(s => s.number === episode.season)?.practice;
  const links = [{
    path: runPath(episode),
    title: `Watch ${episode.name} in Lab Run${isFree(episode) ? '' : ' (Exam Pass)'}`,
    body: episode.question
  }];
  if (practice) links.push({
    path: '/study-quiz?category=' + practice.category,
    title: practice.label,
    body: 'Try a question and review the explanation after you answer.'
  });
  return links;
}
