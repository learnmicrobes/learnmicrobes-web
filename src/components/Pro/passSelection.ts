import { EXAM_PASSES } from '../../config/examPass';
import { catalog, freeIds, casePassEnabled } from '../../data/caseCatalog.generated';
import { isFree, labRuns, runPath } from '../../data/labRun';

export const freeCase = (id: string) => freeIds.includes(id);

// Only published, paid catalog entries can become return destinations.
export function passDestination(params: URLSearchParams) {
  const episode = labRuns.find(e => !isFree(e) && e.slug === params.get('episode'));
  const item = catalog.find(c => casePassEnabled && !freeCase(c.id) && c.id === params.get('case'));
  if (episode) return { episode, query: 'episode=' + encodeURIComponent(episode.slug), title: episode.story || episode.name, organism: episode.organism && episode.story ? episode.name : '',
    label: 'Watch now', path: runPath(episode), entry: 'lab_run' };
  if (item) return { query: 'case=' + encodeURIComponent(item.id), title: item.title,
    label: 'Start ' + item.title, path: '/case-study-simulator?start=' + encodeURIComponent(item.id), entry: 'case_preview' };
  if (params.get('from') === 'mock') return { query: 'from=mock', title: 'Adaptive mock exam',
    label: 'Return to mock exam', path: '/mock-exam', entry: 'mock_exam' };
  return { query: '', title: '', label: 'Explore Lab Run', path: '/lab-run', entry: 'comparison' };
}

export function selectedPass(params: URLSearchParams) {
  return EXAM_PASSES.find(plan => String(plan.days) === params.get('days'))
    ?? EXAM_PASSES.find(plan => plan.days === 90 && plan.link)
    ?? EXAM_PASSES.find(plan => plan.link);
}

// Use the same catalog and prices for the order summary and the purchase page.
// A payment confirmation should only ask for sign-in, never offer a new sale.
export function passForAuth(path: string | null) {
  if (!path) return null;
  const {pathname, searchParams} = new URL(path, 'https://local.invalid');
  // Plain sign-in from the pricing page is not an order: only a picked length is.
  if (!/^\/pro\/?$/.test(pathname) || !searchParams.has('days') || searchParams.get('pass') === 'success') return null;
  const plan = selectedPass(searchParams);
  if (!plan?.link) return null;
  return { plan, target: passDestination(searchParams), path };
}
