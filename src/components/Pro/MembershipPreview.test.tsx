import { expect, test, jest } from '@jest/globals';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { labRuns, isFree, thumbSrc } from '../../data/labRun';
import HomePricing from '../Home/HomePricing';
import MembershipPreview from './MembershipPreview';

let mockSignedIn = false;
let mockStatus = 'free';
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockSignedIn ? {id:'test-user'} : null, isAuthReady:true })
}));
jest.mock('../../hooks/useExamPass', () => ({
  useExamPass: () => ({
    activeUntil:mockStatus === 'active' ? new Date(2030,1,1) : null,
    isLoading:mockStatus === 'loading', failed:mockStatus === 'failed'
  })
}));
jest.mock('../../data/caseCatalog.generated', () => ({
  catalog:[{id:'free'}, {id:'locked', title:'Selected example', stages:[{},{}]}], freeIds:['free'], casePassEnabled:true
}));
jest.mock('../../config/examPass', () => ({
  EXAM_PASS_ON_SALE: true,
  EXAM_PASSES: [
    { days: 30, price: '$5.99', dailyNote: 'About 20¢ a day', link: 'short' },
    { days: 90, price: '$11.99', dailyNote: 'About 13¢ a day', link: 'medium' },
    { days: 180, price: '$17.99', dailyNote: 'About 10¢ a day', link: 'long' }
  ],
  foundingPriceNote:()=>null, formatPassDate:()=>'later', foundingPrice:()=>null,
  buildExamPassCheckoutUrl:()=> 'https://example.invalid/checkout'
}));
function render(signedIn: boolean, status: string, url = '/pro?case=locked') {
  mockSignedIn = signedIn;
  mockStatus = status;
  return renderToStaticMarkup(<StaticRouter location={url}><MembershipPreview /></StaticRouter>);
}
test('guests see the price and retain the selected case through authentication', () => {
  const page = render(false, 'free');
  expect(page).toContain('$11.99');
  expect(page).toContain('About 13¢ a day');
  expect(page).not.toContain('Founding price');
  expect(page).toContain('Selected example');
  expect(page).toContain('/login?redirectTo=%2Fpro%3Fcase%3Dlocked');
  expect(page).toContain('/case-study-simulator?tier=free');
  expect(page).not.toContain('Continue to Stripe checkout');
});
test('checkout is limited to verified free accounts', () => {
  expect(render(true,'free')).toContain('Continue to Stripe checkout');
  for (const status of ['failed','loading','active']) {
    expect(render(true,status)).not.toContain('Continue to Stripe checkout');
  }
  expect(render(true,'active')).toContain('/case-study-simulator?start=locked');
});
test('Back returns to the page the visitor came from, with the case library as the fallback', () => {
  window.history.replaceState(null, '');
  expect(render(false,'free')).toContain('Case library');
  window.history.replaceState({idx:2}, '');
  const page = render(false,'free');
  expect(page).toContain('>Back<');
  expect(page).not.toContain('Case library');
  window.history.replaceState(null, '');
});

test('an episode keeps its destination and the return page never sells a second pass', () => {
  const episode = labRuns.find(e => !isFree(e))!;
  const query = 'episode=' + episode.slug;
  expect(render(false, 'free', '/pro?' + query)).toContain(thumbSrc(episode));
  if (episode.story) expect(render(false, 'free', '/pro?' + query)).toContain(episode.story);
  expect(render(false, 'free', '/pro?' + query)).toContain(encodeURIComponent('/pro?' + query));
  sessionStorage.setItem('learnmicrobes_pass_destination_test-user', query);
  expect(render(true, 'free', '/pro?pass=success')).not.toContain('Continue to Stripe checkout');
  expect(render(true, 'active', '/pro?pass=success')).toContain('/lab-run/' + episode.slug);
  expect(render(true, 'active', '/pro?episode=unknown')).not.toContain('Watch now');
  sessionStorage.clear();
});

test('the upgrade shows additional content alongside totals and keeps free study options visible', () => {
  const page = render(false, 'free', '/pro');
  const locked = labRuns.filter(episode => !isFree(episode));
  expect(page).toContain(locked.length + ' more Lab Run');
  expect(page).toContain('1 more clinical case</strong>');
  expect(page).toContain('All ' + labRuns.length);
  expect(page).toContain('All 2');
  expect(page).toContain('No automatic renewal');
  expect(page).toContain('Full refund within 14 days');
  expect(page).toContain('Your 90 days start when payment is confirmed');
  expect(page).toContain('href="/lab-run"');
  expect(page).toContain('href="/mock-exam"');
  expect(page).toContain('href="/case-study-simulator?tier=free"');
});

test('mock exam referrals survive both account entry points and an active pass goes back to the exam', () => {
  const url = '/pro?from=mock';
  const guest = render(false, 'free', url);
  for (const route of ['/login', '/register']) {
    expect(guest).toContain(route + '?redirectTo=' + encodeURIComponent(url));
  }
  const afterAttempt = render(true, 'free', url);
  expect(afterAttempt).toContain('href="/study-quiz"');
  expect(afterAttempt).not.toContain('1 free attempt per account');
  expect(render(true, 'active', url)).toContain('Return to mock exam');
  expect(render(true, 'active', url)).not.toContain('$11.99');
});

test('access checks and confirmation states never show an offer to purchase again', () => {
  for (const page of [render(true, 'loading'), render(true, 'failed'), render(true, 'active'),
    render(false, 'free', '/pro?pass=success'), render(true, 'free', '/pro?pass=success')]) {
    expect(page).not.toContain('membership-order');
    expect(page).not.toContain('About 13¢ a day');
    expect(page).not.toContain('Continue with 90 days');
  }
  expect(render(true, 'failed')).toContain('contact support');
  expect(render(true, 'failed')).toContain('Browse Lab Run');
});

test('all prices are shown and the chosen length survives login and registration', () => {
  for (const days of [30, 90, 180]) {
    const url = '/pro?from=mock&days=' + days;
    const page = render(false, 'free', url);
    expect(page).toContain('Continue with ' + days + ' days');
    for (const price of ['$5.99', '$11.99', '$17.99']) expect(page).toContain(price);
    for (const route of ['/login', '/register']) expect(page).toContain(route + '?redirectTo=' + encodeURIComponent(url));
    expect(render(true, 'free', url)).toContain('Your ' + days + ' days start when payment is confirmed');
  }
});

test('home links guests to the selected term and hides purchases for active passes', () => {
  const home = () => renderToStaticMarkup(<StaticRouter location="/"><HomePricing onCreateAccount={() => undefined} /></StaticRouter>);
  mockSignedIn = false;
  mockStatus = 'free';
  const guest = home();
  for (const days of [30, 90, 180]) {
    expect(guest).toContain('/register?redirectTo=' + encodeURIComponent('/pro?days=' + days));
  }
  expect(guest).not.toContain('Placeholder price');
  mockSignedIn = true;
  expect(home().match(/<button[^>]*>Get (30|90|180) days/g)).toHaveLength(3);
  mockStatus = 'active';
  expect(home()).toBe('');
});
