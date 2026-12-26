import { expect, test, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import { existsSync, readFileSync } from 'fs';
import { labRuns, isFree, labSeasons, posterSrc, seasonEpisodes, thumbSrc, upcomingRuns } from '../../data/labRun';
import LabRun from './LabRun';

let mockActiveUntil: Date | null = null;
let mockSignedIn = false;
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockSignedIn ? {id:'test-user'} : null })
}));
jest.mock('../../hooks/useExamPass', () => ({
  useExamPass: () => ({activeUntil:mockActiveUntil, isLoading:false, failed:false})
}));
jest.mock('../../lib/supabaseClient', () => ({supabase:null}));

const render = (slug:string) => renderToStaticMarkup(
  <StaticRouter location={'/lab-run/'+slug}>
    <Routes><Route path="/lab-run/:slug?" element={<LabRun />} /></Routes>
  </StaticRouter>
);

test('free episodes play from public; anything else needs a pass', () => {
  for (const e of labRuns.filter(isFree)) {
    const html = render(e.slug);
    expect(html).toContain('/lab-run/'+e.slug+'-desktop.mp4');
    expect(html).toContain('data-format="desktop"');
    expect(html).not.toMatch(/<video[^>]* poster=/);
    expect(html).toContain('lr-choice');
    expect(html).toContain('aria-labelledby="lr-episode-title" aria-description="Lab Run video with English captions"');
    expect(html).toContain('id="lr-episode-title"');
  }
});

test('English tracks follow episode access and valid cue timing', () => {
  for (const e of labRuns) {
    const src = '/lab-run/' + e.slug + '-web2.vtt';
    const rendered = render(e.slug);
    expect(existsSync('public' + src)).toBe(isFree(e));
    if (!isFree(e)) {
      expect(rendered).not.toContain('<track');
      expect(rendered).not.toContain(src);
      continue;
    }
    const revision = e.season === 2 ? '?v=workshops3' : e.season === 3 ? '?v=harbor3' : '';
    expect(rendered).toContain('<track kind="captions" src="' + src + revision + '"');
    expect(rendered).toContain('/lab-run/' + e.slug + '-desktop.mp4' + revision + '"');
    const vtt = readFileSync('public' + src, 'utf8').replace(/\r/g, '');
    expect(vtt.startsWith('WEBVTT\n\n')).toBe(true);
    const cues = vtt.trim().split('\n\n').slice(1);
    expect(cues.length).toBeGreaterThan(0);
    let end = '';
    for (const cue of cues) {
      const [time, line] = cue.split('\n');
      const [start, , stop, position] = time.split(' ');
      expect(position).toMatch(/^line:\d+%,center$/);
      expect(Boolean(line) && start >= end && stop > start).toBe(true);
      end = stop;
    }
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

test('library badges reflect active and expired access across all seasons', () => {
  mockSignedIn = true;
  try {
    mockActiveUntil = new Date(Date.now() + 60000);
    const active = render('');
    expect(active).not.toContain('lr-lock');
    expect(active).not.toContain('lr-art--locked');
    expect(active).not.toContain('data-icon="lock"');
    const paidCount = labRuns.filter(e => !isFree(e)).length;
    expect(active.match(/Included/g)).toHaveLength(paidCount);
    mockActiveUntil = new Date(Date.now() - 60000);
    expect(render('').match(/class="lr-lock"/g)).toHaveLength(paidCount);
  } finally {
    mockSignedIn = false;
    mockActiveUntil = null;
  }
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

test('all released episodes have matching, versioned cards and covers', () => {
  for (const e of labRuns) {
    const [card, version] = thumbSrc(e).split('?');
    expect(card).toBe('/lab-run/thumbs/' + e.slug + '.webp');
    expect(version).toMatch(/^v=[0-9]+$/);
    expect(posterSrc(e)).toBe('/lab-run/posters/' + e.slug + '.webp?' + version);
  }
});

test('every art file an episode points at is in public/', () => {
  for (const e of [...labRuns, ...upcomingRuns]) {
    expect(existsSync('public' + thumbSrc(e).split('?')[0])).toBe(true);
  }
  for (const e of labRuns) {
    const poster = posterSrc(e);
    if (poster) expect(existsSync('public' + poster.split('?')[0])).toBe(true);
  }
});

test('free episodes include the first two workshops and the first three Cargo Harbor stories', () => {
  const harbor = labRuns.filter(e => e.season === 3);
  expect(harbor.map(e => e.position)).toEqual(Array.from({length: 13}, (_, i) => i + 1));
  expect(labRuns.filter(e => e.season === 2 && isFree(e)).map(e => e.slug)).toEqual([
    'staphylococcus-aureus', 'staphylococcus-epidermidis'
  ]);
  expect(harbor.filter(isFree).map(e => e.slug)).toEqual([
    'escherichia-coli', 'klebsiella-pneumoniae', 'klebsiella-oxytoca'
  ]);
  expect(labRuns.filter(isFree)).toHaveLength(11);
  expect(labRuns).toHaveLength(28);
  expect(render('')).toContain('href="/lab-run#lr-season-3"');
  expect(render('micrococcus')).toContain('/lab-run/escherichia-coli');
  for (const e of harbor) {
    const page = render(e.slug);
    expect(page).toContain('/lab-run#lr-season-3');
    expect(e.options[e.answer]).toBeTruthy();
    if (!isFree(e)) {
      expect(page).toContain('/pro?episode=' + e.slug);
      expect(page).not.toContain('<video');
      expect(page).not.toContain(e.check.slice(0, 20));
      expect(page).not.toContain('lr-choice');
    }
  }
  expect(render('the-harbor-mystery')).not.toContain('lr-episode-link--next');
});
