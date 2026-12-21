import { beforeEach, expect, test } from '@jest/globals';
import { guestQuizCountKey, guestStudy, quizStateKey, starterKey, studyStorage } from '../../utils/studyStorage';
import { STATE_KEY } from '../../tools/MockExam/examSession';
import { saveProgress } from '../LabRun/progress';
import { homeEpisode, homeStart } from './homeStart';

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});

const starter = '/study-quiz?starter=1';
const guest = () => homeStart(guestStudy, false);

test('first visit offers the starter, the mock exam and the free Cargo Harbor premiere on reload', () => {
  expect(guest().primary).toEqual({ path: starter, text: 'Try 5 free questions' });
  expect(guest().secondary.path).toBe('/mock-exam');
  expect(homeEpisode().episode.slug).toBe('escherichia-coli');
  expect(homeEpisode().episode.access).toBe('free');
});

test('an unfinished starter and its results are reachable after guest work transfers', () => {
  const account = studyStorage('demo');
  for (const store of [guestStudy, account]) {
    store.setItem(starterKey, JSON.stringify(['a', 'b']));
    expect(homeStart(store, store === account).primary).toEqual({ path: starter, text: 'Resume quick practice' });
    store.setItem(starterKey, JSON.stringify(['a','b','c','d','e']));
    expect(homeStart(store, store === account).primary.text).toBe('Review my 5 answers');
    store.setItem(quizStateKey, JSON.stringify({answeredIds: ['q']}));
    expect(homeStart(store, store === account).primary.path).toBe('/study-quiz');
  }
});

test('the homepage respects a shared guest limit without carrying over study details', () => {
  localStorage.setItem(guestQuizCountKey, '13');
  expect(guest().primary.text).toBe('Start quick practice');
  expect(guest().description).toContain('2 guest questions left');
  localStorage.setItem(guestQuizCountKey, '14');
  expect(guest().description).toContain('1 guest question left');
  localStorage.setItem(guestQuizCountKey, '15');
  expect(guest().primary.path).toBe('/login?redirectTo=' + encodeURIComponent(starter));
  expect(homeStart(studyStorage('other'),true).primary.path).toBe('/practice');
});

test('a saved mock gets first priority for its own learner only', () => {
  const account = studyStorage('learner');
  account.setItem(STATE_KEY, JSON.stringify({version: 2, status: 'running'}));
  expect(homeStart(account,true).primary.path).toBe('/mock-exam');
  expect(homeStart(studyStorage('other'),true).secondary.path).toBe('/mock-exam');
  account.setItem(STATE_KEY, JSON.stringify({version: 2, status: 'finished'}));
  expect(homeStart(account,true).primary.path).toBe('/practice');
});

test('damaged optional saves cannot break a fresh visit', () => {
  guestStudy.setItem(starterKey, '{');
  guestStudy.setItem(quizStateKey, 'null');
  expect(guest().primary.path).toBe(starter);
});

test('returning learners see their own free episode and a completed pilot advances', () => {
  const sample = { currentTime: 14, duration: 100, ended: false };
  saveProgress('urine', 'one', sample as HTMLVideoElement);
  saveProgress('micrococcus', 'one', sample as HTMLVideoElement);
  expect(homeEpisode('one').episode.slug).toBe('urine');
  expect(homeEpisode('one').progress?.seconds).toBe(14);
  expect(homeEpisode('two').episode.slug).toBe('escherichia-coli');
  expect(homeEpisode().episode.slug).toBe('escherichia-coli');
  saveProgress('sputum', undefined, { ...sample, ended: true } as HTMLVideoElement);
  expect(homeEpisode().episode.slug).toBe('urine');
});
