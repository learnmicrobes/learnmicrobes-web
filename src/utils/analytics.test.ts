import { test, expect, beforeEach, jest } from '@jest/globals';
import { analyticsSection, socialLanding, trackReturnVisit, safeParams, syncAnalytics, trackEvent } from './analytics';
import { analyticsChoice, chooseAnalytics, visitKey } from './privacy';

beforeEach(() => { localStorage.clear(); });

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


test('analytics defaults on without saving consent and stays inactive on localhost', () => {
  expect(analyticsChoice()).toBe('allowed');
  expect(localStorage.length).toBe(0);
  trackReturnVisit();
  expect(localStorage.getItem(visitKey)).toBeNull();
  chooseAnalytics('allowed');
  syncAnalytics();
  trackEvent('page_view');
  expect(document.querySelector('iframe')).toBeNull();
  expect(localStorage.getItem(visitKey)).toBeNull();
});

test('decline removes analytics only and preserves other saves', () => {
  localStorage.setItem(visitKey,'100,101');
  localStorage.setItem('learnmicrobes_study_v2:user:test:quiz','saved');
  document.cookie = '_ga=fixture; path=/';
  document.cookie = '_ga_M85ZTJD2ER=fixture; path=/';
  chooseAnalytics('declined');
  expect(analyticsChoice()).toBe('declined');
  expect(document.cookie).not.toContain('_ga');
  expect(localStorage.getItem(visitKey)).toBeNull();
  expect(localStorage.getItem('learnmicrobes_study_v2:user:test:quiz')).toBe('saved');
});

test('privacy signals take precedence over a saved opt-in', () => {
  chooseAnalytics('allowed');
  Object.defineProperty(navigator,'globalPrivacyControl',{configurable:true,value:true});
  try {
    expect(analyticsChoice()).toBe('browser');
    expect(chooseAnalytics('allowed')).toBe(false);
  } finally { Reflect.deleteProperty(navigator,'globalPrivacyControl'); }
});

test('an unreadable or read-only preference store cannot keep analytics running after refusal', () => {
  chooseAnalytics('allowed');
  const blocked = () => { throw new Error('Storage blocked'); };
  const set = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
  const remove = jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
  try {
    expect(chooseAnalytics('declined')).toBe(false);
    expect(analyticsChoice()).toBe('declined');
  } finally {
    set.mockRestore();
    remove.mockRestore();
    chooseAnalytics('declined');
  }
});

test('Do Not Track overrides permission', () => {
  chooseAnalytics('allowed');
  Object.defineProperty(navigator,'doNotTrack',{configurable:true,value:'1'});
  try { expect(analyticsChoice()).toBe('browser'); }
  finally { Reflect.deleteProperty(navigator,'doNotTrack'); }
});

test('only fixed sections are reported, excluding callbacks and private routes', () => {
  const section = (path: string) => analyticsSection(new URL(path, 'https://learnmicrobes.com'));
  expect(section('/lab-run/sample-slug?random=private')).toBe('/lab-run');
  for (const path of ['/login/', '/register','/account','/search','/auth','/privacy','/unknown',
    '/?Q=private','/pro?pass=success','/mock-exam?pass=success','/?code=secret','/#access_token=secret','/?redirectTo=private']) {
    expect(section(path)).toBeNull();
  }
});

test('drop sensitive and unexpected event fields by default', () => {
  const raw = { user_id:'a', email:'email', query:'text', placement:'unknown', destination:'https://sensitive', score_band:90 };
  for (const name of ['profile_updated','search_used','unknown','feedback_clicked']) expect(safeParams(name,raw)).toBeNull();
  expect(safeParams('mock_completed',raw)).toEqual({});
  expect(safeParams('exam_pass_offer_viewed',{...raw,placement:'exam_results'})).toEqual({placement:'exam_results'});
  expect(safeParams('review_week_landing',{channel:'instagram',creative:'private'})).toEqual({channel:'instagram'});
});

test('homepage shortcuts have fixed, distinct events without a title or destination payload', () => {
  const params = { tool_name: 'custom title', path: '/private' };
  for (const event of ['home_hero_lab_run', 'home_card_lab_run', 'home_card_practice',
    'home_card_ascp', 'home_card_atlas', 'home_card_learn', 'home_card_lab_tests']) {
    expect(safeParams(event, params)).toEqual({});
  }
  expect(safeParams('home_card_other', params)).toBeNull();
});

test('Lab Run keeps only coded episode identifiers on its funnel events', () => {
  for (const event of ['lab_run_open','lab_run_play','lab_run_halfway','lab_run_complete']) {
    expect(safeParams(event, {episode:'S02E03'})).toEqual({episode:'S02E03'});
    expect(safeParams(event, {episode:'private-slug'})).toEqual({});
  }
  expect(safeParams('page_view', {episode:'S02E03'})).toEqual({});
});
