import { expect, test } from '@jest/globals';
import { episodeStudy, studyLinks } from './episodeStudy';
import { isFree, labRuns, runPath } from './labRun';
import { getLearnTopicBySlug } from './learnTopics';

test('each released episode leads to a real Learn topic and relevant study links', () => {
  for (const episode of labRuns) {
    const study = episodeStudy(episode);
    if (!study) throw new Error('Missing study links for ' + episode.slug);
    expect(getLearnTopicBySlug(study.topic)).toBeDefined();
    for (const kind of ['topic', 'guide'] as const) {
      const [video, quiz] = studyLinks(kind, study[kind]);
      const match = labRuns.find(item => runPath(item) === video.path);
      if (!match) throw new Error('Unknown episode ' + video.path);
      expect(episodeStudy(match)?.[kind]).toBe(study[kind]);
      expect(video.title.includes('Exam Pass')).toBe(!isFree(match));
      expect(quiz.path).toBe('/study-quiz?category=' + (episode.season === 1 ? 'preanalytics' : 'organism-id'));
    }
  }
});

test('unrelated pages receive no generic episode recommendation', () => {
  expect(studyLinks('topic', 'respiratory-viruses')).toEqual([]);
  expect(studyLinks('guide', 'gram-stain')).toEqual([]);
});
