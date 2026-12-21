import { guestStudy } from '../../utils/studyStorage';

export type Progress = { seconds: number; duration: number; updated: number; complete: boolean };

function key(slug: string, account?: string) {
  return 'learnmicrobes_labrun_v1_' + (account ?? 'guest') + '_' + slug;
}

export function readProgress(slug: string, account?: string): Progress | undefined {
  try {
    const store = account ? localStorage : guestStudy;
    const item = JSON.parse(store.getItem(key(slug, account)) || 'null');
    if (item && Number.isFinite(item.duration) && item.duration > 0 &&
        Number.isFinite(item.seconds) && item.seconds >= 0 && item.seconds < item.duration &&
        Number.isFinite(item.updated) && typeof item.complete === 'boolean') return item;
  } catch { /* Playback still works when storage is blocked. */ }
}

export function saveProgress(slug: string, account: string | undefined, video: HTMLVideoElement) {
  const { currentTime, duration, ended } = video;
  if (!Number.isFinite(duration) || duration <= 0 || (!ended && currentTime <= 0)) return;
  const previous = readProgress(slug, account);
  const item: Progress = {
    seconds: ended ? 0 : Math.floor(currentTime),
    duration, updated: Date.now(), complete: ended || !!previous?.complete
  };
  try {
    const store = account ? localStorage : guestStudy;
    store.setItem(key(slug, account), JSON.stringify(item));
  } catch { /* Storage is optional. */ }
}

export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}
