import { expect, test, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import { existsSync, readFileSync } from 'fs';
import { labRuns, isFree, labSeasons, posterSrc, seasonEpisodes, thumbSrc, upcomingRuns } from '../../data/labRun';
import LabRun from './LabRun';

let mockSignedIn = false;
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockSignedIn ? {id:'test-user'} : null })
}));
jest.mock('../../hooks/useExamPass', () => ({
  useExamPass: () => ({activeUntil:null, isLoading:false, failed:false})
}));
jest.mock('../../lib/supabaseClient', () => ({supabase:null}));

const render = (slug:string) => renderToStaticMarkup(
  <StaticRouter location={'/lab-run/'+slug}>
    <Routes><Route path="/lab-run/:slug?" element={<LabRun />} /></Routes>
  </StaticRouter>
);

test('free episodes play from public; anything else needs a pass', () => {
  for (const e of labRuns.filter(isFree)) {
    expect(render(e.slug)).toContain('/lab-run/'+e.slug+'.mp4');
  }
});

test('direct visits to an Exam Pass episode never expose media without a pass', () => {
  labRuns.push({...labRuns[0],slug:'test-only',number:'99',position:99,access:'pass'});
  try {
    expect(render('test-only')).toContain('Get Exam Pass');
    expect(render('test-only')).toContain('Already have a pass?');
    expect(render('test-only')).not.toContain('Sign in to watch');
    expect(render('test-only')).not.toContain('.mp4');
    mockSignedIn = true;
    expect(render('test-only')).toContain('Get Exam Pass');
    expect(render('test-only')).not.toContain('Already have a pass?');
    expect(render('test-only')).not.toContain('<video');
  } finally {
    mockSignedIn = false;
    labRuns.pop();
  }
});

test('Exam Pass episodes keep the explanation and knowledge check locked without a pass; free ones show them', () => {
  const paid = labRuns.find(e => !isFree(e))!;
  const free = labRuns.find(isFree)!;
  for (const signedIn of [false, true]) {
    mockSignedIn = signedIn;
    const html = render(paid.slug);
    expect(html).toContain('knowledge check are included with Exam Pass');
    expect(html).toContain('lr-check-locked');
    expect(html).not.toContain('lr-choice');
    expect(html).not.toContain(paid.why.slice(0, 40));
  }
  mockSignedIn = false;
  expect(render(free.slug)).toContain('lr-choice');
  expect(render(free.slug)).not.toContain('lr-check-locked');
});

test('library cards soften Exam Pass art without a pass and leave free art sharp', () => {
  const html = render('');
  const locked = (html.match(/lr-art lr-art--locked/g) || []).length;
  expect(locked).toBe(labRuns.filter(e => !isFree(e)).length);
});

test('episodes link to the previous and next episode below the lesson, not inside it', () => {
  const mid = labRuns[1];
  const html = render(mid.slug);
  const nav = html.slice(html.indexOf('lr-episode-nav'));
  expect(html.indexOf('lr-episode-nav')).toBeGreaterThan(html.indexOf('lr-notes'));
  expect(nav).toContain('Previous');
  expect(nav).toContain('/lab-run/' + labRuns[0].slug);
  expect(nav).toContain('/lab-run/' + labRuns[2].slug);
  expect(render(labRuns[0].slug)).not.toContain('lr-episode-link--prev');
});

test('Exam Pass videos are never shipped in public; free ones always are', () => {
  const assemble = readFileSync('scripts/assemble-lab-run.cjs', 'utf8');
  for (const e of labRuns) {
    const listed = assemble.includes("['" + e.slug + "',");
    expect([e.slug, listed]).toEqual([e.slug, isFree(e)]);
    if (!isFree(e)) {
      expect(existsSync('public/lab-run/' + e.slug + '.mp4')).toBe(false);
      expect(existsSync('media/lab-run/' + e.slug + '.0')).toBe(false);
    }
  }
});

test('upcoming episodes show their art as Coming soon cards, never as links or video', () => {
  upcomingRuns.push({season: 2, position: 99, slug: 'staphylococcus-aureus', name: 'Upcoming test', question: 'Test only'});
  try {
    const html = render('');
    expect(html).toContain('Coming soon');
    expect(html).not.toContain('blur');
    expect(html).toContain('Upcoming test');
  } finally {
    upcomingRuns.pop();
  }
});

test('seasons list every episode once and story titles stay under the organism name', () => {
  const listed = labSeasons.flatMap(s => seasonEpisodes(s.number)).map(e => e.slug);
  expect(listed.sort()).toEqual([...labRuns, ...upcomingRuns].map(e => e.slug).sort());
  expect(new Set(listed).size).toBe(listed.length);
  const html = render('');
  expect(html).toContain('Specimen Collection');
  expect(html).toContain('Microbe Workshops');
  expect(html.indexOf('<i>Staphylococcus aureus</i>')).toBeLessThan(html.indexOf('The Golden Workshop'));
  expect(new Set(labRuns.map(e => e.season + '-' + e.position)).size).toBe(labRuns.length);
});

test('every art file an episode points at is in public/', () => {
  for (const e of [...labRuns, ...upcomingRuns]) {
    expect(existsSync('public' + thumbSrc(e).split('?')[0])).toBe(true);
  }
  for (const e of labRuns) {
    const poster = posterSrc(e);
    if (poster) expect(existsSync('public' + poster)).toBe(true);
  }
});
