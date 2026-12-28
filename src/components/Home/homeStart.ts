import { isFree, labRuns } from '../../data/labRun';
import { mockExamLabel, type MockAccess } from '../../hooks/useMockAccess';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import {
  devicePreferences, guestQuizCountKey, guestQuizLimit, quizStateKey,
  readStudyJson, starterKey, type StudyStorage
} from '../../utils/studyStorage';
import { readProgress } from '../LabRun/progress';

const starterPath = '/study-quiz?starter=1';
const freeEpisodes = labRuns.filter(isFree);


// The home card only promises playback of free material. Paid episodes still
// have their own return path through Lab Run, where access is checked.
export function homeEpisode(accountId?: string) {
  const items = freeEpisodes.map(episode => ({ episode, progress: readProgress(episode.slug, accountId) }));
  const unfinished = items.filter(item => item.progress?.seconds)
    .sort((a, b) => (b.progress?.updated ?? 0) - (a.progress?.updated ?? 0));
  if (!items.some(item => item.progress?.seconds || item.progress?.complete)) {
    return items.find(item => item.episode.season === 3 && item.episode.position === 1) ?? items[0];
  }
  return unfinished[0] ?? items.find(item => !item.progress?.complete) ?? items[0];
}

export function quizAnswered(storage: StudyStorage) {
  const ids = readStudyJson<{ answeredIds?: unknown }>(storage, quizStateKey)?.answeredIds;
  return Array.isArray(ids) ? ids.length : 0;
}

export function homeStart(storage: StudyStorage, access: MockAccess) {
  const signedIn = access !== 'guest';
  const picks = readStudyJson<unknown>(storage, starterKey);
  const starter = Array.isArray(picks) && picks.length <= 5 && picks.every(p => typeof p === 'string') ? picks.length : 0;
  const answered = quizAnswered(storage);
  const used = Number(devicePreferences.getItem(guestQuizCountKey));
  const left = guestQuizLimit - Math.max(answered, Number.isFinite(used) ? used : 0);
  const more = starter > 0 && starter < 5;
  const practicePath = more || !answered ? starterPath : '/study-quiz';
  let practice = { path: starterPath, text: 'Try 5 free questions' };
  if (!signedIn && left <= 0 && (starter !== 5 || answered > 0)) {
    practice = { path: buildAuthRedirectPath('/login', practicePath), text: 'Sign in to continue' };
  } else if (more) {
    practice.text = 'Resume quick practice';
  } else if (answered) {
    practice = { path: '/study-quiz', text: 'Continue practice' };
  } else if (starter === 5) {
    practice.text = 'Review my 5 answers';
  } else if (signedIn) {
    practice = { path: '/practice', text: 'Start practicing' };
  } else if (left < 5) {
    practice.text = 'Start quick practice';
  }

  // Visitors without an account start with the short practice. For learners the
  // mock exam leads until its free attempt is used, except that an unfinished
  // quick round comes first because it takes a minute to complete.
  const practiceFirst = !signedIn || (access !== 'open' && (more || access === 'used'));
  const mock = { path: '/mock-exam', text: signedIn ? mockExamLabel[access] : 'Free mock exam' };
  const description = access === 'open' ? 'You have a saved mock exam. Open it to check the timer and your answers.'
    : !practiceFirst ? '100 timed microbiology questions, scored by subject. Allow 2 hours 30 minutes.'
    : !signedIn && left <= 0 ? 'You’ve used your guest questions. A free account lets you keep practicing and save your progress.'
    : more ? `You’ve answered ${starter} of 5 questions. Pick up where you left off.`
    : answered ? 'Continue your quiz or choose a new subject below.'
    : starter === 5 ? 'You finished all five questions. Revisit the explanations or choose a subject below.'
    : !signedIn && left < 5 ? `You have ${left} guest question${left === 1 ? '' : 's'} left. Sign in for more practice.`
    : signedIn ? 'Practice identifying organisms and interpreting lab results. Get an explanation after each answer.'
    : 'Practice identifying organisms and interpreting lab results. Get an explanation after each answer. No account needed.';
  return { primary: practiceFirst ? practice : mock, secondary: practiceFirst ? mock : practice, description };
}
