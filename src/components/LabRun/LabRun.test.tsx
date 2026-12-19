import { expect, test, jest } from '@jest/globals';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import { labRuns, isFreeRun } from '../../data/labRun';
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
