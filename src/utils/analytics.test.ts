import { test, expect, jest } from '@jest/globals';
import { socialLanding, trackReturnVisit, observeOffer } from './analytics';

test('recognizes published and future tagged creatives without accepting arbitrary text', () => {
  for (const [channel, campaign, creative] of [
    ['facebook', 'lm_week1_dec26', 'mon_photo'],
    ['instagram', 'lm_review_week1', 'day1'],
    ['tiktok', 'lm_cases', 'clip_01']
  ]) {
    const tags = new URLSearchParams({utm_source: channel, utm_campaign: campaign, utm_content: creative});
    expect(socialLanding(tags.toString())).toEqual({channel, campaign, creative});
    tags.set('utm_content', 'private@email.test');
    expect(socialLanding(tags.toString())).toBeNull();
  }
});

test('counts a return once per UTC day and distinguishes day seven', () => {
  const send = jest.fn();
  window.gtag = send;
  for (const day of [100,100,101,107,107,108]) trackReturnVisit(day * 86400000);
  expect(send.mock.calls).toEqual([
    ['event', 'visit_cohort_started', {}],
    ['event', 'return_visit', { day_seven: false }],
    ['event', 'return_visit', { day_seven: true }],
    ['event', 'return_visit', { day_seven: false }]
  ]);
});

test('an offer below the fold is only counted once after crossing the threshold', () => {
  const send = jest.fn();
  window.gtag = send;
  let report: (items: {intersectionRatio: number}[]) => void = () => {};
  Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: class {
    constructor(callback: typeof report) { report = callback; }
    observe() {}
    disconnect() {}
  }});
  const link = document.body.appendChild(document.createElement('a'));
  link.dataset.offer = 'exam_results';
  observeOffer(link);
  for (const intersectionRatio of [0,0.2,0.5,1]) report([{intersectionRatio}]);
  expect(send.mock.calls).toEqual([['event','exam_pass_offer_viewed',{placement:'exam_results'}]]);
  link.remove();
});
