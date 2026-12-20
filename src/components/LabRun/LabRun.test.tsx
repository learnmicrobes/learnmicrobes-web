import { expect, test, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import { existsSync } from 'fs';
import { labRuns, isFreeRun, labSeasons, posterSrc, seasonEpisodes, thumbSrc, upcomingRuns } from '../../data/labRun';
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

test('free episodes are determined by topic position', () => {
  expect([0,1,2,3,4,5].map(isFreeRun)).toEqual([false,true,true,true,true,false]);
  for (const e of labRuns.filter(e => isFreeRun(e.position))) {
    expect(render(e.slug)).toContain('/lab-run/'+e.slug+'.mp4');
  }
});

test('direct visits to a fifth episode never expose media without a pass', () => {
  labRuns.push({...labRuns[0],slug:'test-only',number:'05',position:5});
  try {
    expect(render('test-only')).toContain('Sign in');
    expect(render('test-only')).not.toContain('.mp4');
    mockSignedIn = true;
    expect(render('test-only')).toContain('View Exam Pass');
    expect(render('test-only')).not.toContain('<video');
  } finally {
    mockSignedIn = false;
    labRuns.pop();
  }
});

test('upcoming episodes show their art as Coming soon cards, never as links or video', () => {
  const html = render('');
  for (const e of upcomingRuns) {
    expect(html).toContain('/lab-run/' + e.slug + '.webp');
    expect(html).not.toContain('href="/lab-run/' + e.slug + '"');
    expect(html).not.toContain(e.slug + '.mp4');
  }
  expect(html).toContain('Coming soon');
  expect(html).not.toContain('blur');
  expect(render(upcomingRuns[0].slug)).not.toContain('<video');
});

test('seasons list every episode once and story titles stay under the organism name', () => {
  const listed = labSeasons.flatMap(s => seasonEpisodes(s.number)).map(e => e.slug);
  expect(listed.sort()).toEqual([...labRuns, ...upcomingRuns].map(e => e.slug).sort());
  expect(new Set(listed).size).toBe(listed.length);
  const html = render('');
  expect(html).toContain('Specimen Collection');
  expect(html).toContain('Microbe Workshops');
  expect(html.indexOf('<i>Staphylococcus aureus</i>')).toBeLessThan(html.indexOf('The Golden Workshop'));
});

test('every art file an episode points at is in public/', () => {
  for (const e of [...labRuns, ...upcomingRuns]) {
    expect(existsSync('public' + thumbSrc(e))).toBe(true);
  }
  for (const e of labRuns) {
    const poster = posterSrc(e);
    if (poster) expect(existsSync('public' + poster)).toBe(true);
  }
});
