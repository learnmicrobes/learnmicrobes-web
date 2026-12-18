import { expect, test } from '@jest/globals';
import { clock, readProgress, saveProgress } from './progress';

test('guest, account and episode positions stay separate', () => {
  const video = {currentTime: 67.2, duration: 90, ended:false} as HTMLVideoElement;
  saveProgress('example', undefined, video);
  expect(clock(readProgress('example')!.seconds)).toBe('1:07');
  expect(readProgress('example','learner')).toBeUndefined();
  expect(readProgress('another')).toBeUndefined();
});

test('completion clears resume but survives rewatching', () => {
  const video = {currentTime: 56, duration: 56, ended:true} as HTMLVideoElement;
  saveProgress('example','learner',video);
  expect(readProgress('example','learner')).toMatchObject({complete:true, seconds:0});
  saveProgress('example','learner',{...video, ended:false,currentTime:10});
  expect(readProgress('example','learner')).toMatchObject({complete:true,seconds:10});
});
