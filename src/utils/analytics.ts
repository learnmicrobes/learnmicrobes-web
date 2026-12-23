import { analyticsChoice, clearAnalytics, visitKey } from './privacy';

type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;
const measurement = 'G-M85ZTJD2ER';
const sections = new Set([
  'learn','lab-run','visuals','atlas','review','practice','tools','guides','study-quiz','case-study-simulator',
  'mock-exam','flashcards','pro','daily','ascp-microbiology-review','study-plan','certification-study-paths',
  'biochemical-calculator','biochemical-tests','gram-positive-roadmap','gram-negative-roadmap',
  'obligate-anaerobe-roadmap','unknown-isolate-workup','special-pathogens','syndrome-diagnostic-path',
  'do-not-routine-culture','about','faq','mission'
]);
// One fixed event per homepage shortcut keeps GA4 counts distinct without sending labels or URLs.
const homeCards = ['practice', 'lab_run', 'ascp', 'atlas', 'learn', 'lab_tests'] as const;
export type HomeCard = typeof homeCards[number];
const events = new Set(`
  page_view visit_cohort_started return_visit review_week_landing home_hero_lab_run practice_quick_start
  practice_start_click guide_opened roadmap_started flashcard_rated visual_card_opened
  atlas_check_opened atlas_check_answered atlas_practice_clicked certification_path_opened
  starter_first_answer starter_completed starter_registration_clicked starter_continue_clicked
  quiz_started quiz_completed quiz_gate_reached gate_cta_signup_clicked signup_cta_clicked
  lab_run_open lab_run_play lab_run_halfway lab_run_complete mock_started mock_completed mock_timed_out
  mock_review_practice_clicked mock_registration_clicked case_preview_opened case_study_started
  case_study_completed case_study_answered case_compare_clicked case_preview_free_clicked
  pro_page_viewed pro_signin_clicked pro_free_cases_clicked exam_pass_offer_viewed
  exam_pass_checkout_opened study_plan_created
`.trim().split(/\s+/));

homeCards.forEach(card => events.add(`home_card_${card}`));

export function analyticsSection(url: URL) {
  if (url.hash || Array.from(url.searchParams.keys()).some(k =>
    /^(q|search|query|code|token|.*_token|type|pass|redirectto|lm_path|error.*|email|session_id)$/i.test(k))) return null;
  if (url.pathname === '/') return '/';
  const section = url.pathname.split('/')[1];
  return sections.has(section) ? '/' + section : null;
}

export function safeParams(name: string, input: AnalyticsEventParams) {
  if (!events.has(name)) return null;
  const output: AnalyticsEventParams = {};
  if (name.startsWith('lab_run_') && typeof input.episode === 'string' && /^S[0-9]{2}E[0-9]{2}$/.test(input.episode)) {
    output.episode = input.episode;
  }
  for (const key of ['day_seven','resumed','is_guest','with_pass']) {
    if (typeof input[key] === 'boolean') output[key] = input[key];
  }
  if (name === 'review_week_landing' && ['facebook','instagram','tiktok'].includes(String(input.channel))) {
    output.channel = input.channel;
  }
  for (const key of ['placement','entry']) {
    const value = input[key];
    if (typeof value === 'string' && ['atlas','study','lab_run','comparison','case_preview','case_library',
        'mock_exam','exam_intro','exam_results'].includes(value)) output[key] = value;
  }
  return output;
}

type MetricWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
};
let frame: HTMLIFrameElement | undefined;
let sender: MetricWindow['gtag'];
let pending: [string, AnalyticsEventParams][] = [];
let lastPage = '';

function allowedSection() {
  if (typeof window === 'undefined' || analyticsChoice() !== 'allowed' ||
      !['https://learnmicrobes.com','https://www.learnmicrobes.com'].includes(location.origin)) return null;
  return analyticsSection(new URL(location.href));
}

function stop() {
  frame?.remove();
  frame = undefined;
  sender = undefined;
  pending = [];
  lastPage = '';
}

// A separate, fixed document keeps automatic history, form and outbound link
// measurement off the learner's page. Never copy its URL, title or referrer.
function start() {
  if (frame) return;
  const host = document.createElement('iframe');
  host.hidden = true;
  host.referrerPolicy = 'no-referrer';
  host.title = 'Optional site analytics';
  host.src = '/metrics.html';
  host.onload = () => {
    if (host !== frame || !allowedSection()) return;
    const child = host.contentWindow as MetricWindow | null;
    if (!child || child.location.pathname !== '/metrics.html') return;
    const layer: IArguments[] = [];
    child.dataLayer = layer;
    function send(..._args: unknown[]) { layer.push(arguments); }
    child.gtag = send;
    send('consent','default',{analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    send('js', new Date());
    send('config', measurement, {
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
      page_location:'https://learnmicrobes.com/', page_title:'Learn Microbes', page_referrer:''
    });
    sender = send;
    for (const [name, params] of pending) send('event',name,params);
    pending = [];
    const tag = child.document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
    child.document.head.appendChild(tag);
  };
  frame = host;
  document.body.appendChild(host);
}

export function syncAnalytics() {
  const section = allowedSection();
  if (!section) {
    stop();
    if (analyticsChoice() !== 'allowed') clearAnalytics();
    return;
  }
  start();
  if (lastPage !== section) {
    lastPage = section;
    trackEvent('page_view');
  }
  trackReturnVisit();
}

export function trackEvent(eventName: string, input: AnalyticsEventParams = {}) {
  const section = allowedSection();
  const params = safeParams(eventName, input);
  if (!section || !params) return;
  start();
  params.page_location = 'https://learnmicrobes.com' + section;
  params.page_title = section === '/' ? 'Home' : section.slice(1);
  params.page_referrer = '';
  if (sender) sender('event', eventName, params);
  else if (pending.length < 50) pending.push([eventName, params]);
}

export function socialLanding(search: string) {
  const params = new URLSearchParams(search);
  const channel = params.get('utm_source')?.toLowerCase();
  const campaign = params.get('utm_campaign');
  const creative = params.get('utm_content');
  if (!channel || !['facebook', 'instagram', 'tiktok'].includes(channel) ||
      !campaign || !/^lm_[a-z0-9_-]{1,61}$/i.test(campaign) ||
      !creative || !/^[a-z0-9_-]{1,64}$/i.test(creative)) return null;
  return { channel, campaign, creative };
}

// A rendered link below the fold is not yet a viewed offer.
export function observeOffer(node: HTMLElement | null) {
  if (!node || typeof IntersectionObserver === 'undefined') return;
  let counted = false;
  const observer = new IntersectionObserver(entries => {
    if (!counted && node.isConnected && entries.some(entry => entry.intersectionRatio >= 0.5)) {
      counted = true;
      observer.disconnect();
      trackEvent('exam_pass_offer_viewed', { placement: node.dataset.offer });
    }
  }, { threshold: 0.5 });
  observer.observe(node);
}

// Calendar days in UTC. No account identifier or browsing history is stored.
export function trackReturnVisit(now = Date.now()) {
  const day = Math.floor(now / 86400000);
  if (!allowedSection()) return;
  const key = visitKey;
  try {
    const [first, last] = (localStorage.getItem(key) || '').split(',').map(Number);
    if (last === day) return;
    const valid = first > 0 && first <= last && last < day;
    localStorage.setItem(key, [valid ? first : day, day].join(','));
    if (!valid) trackEvent('visit_cohort_started');
    else trackEvent('return_visit', { day_seven: day - first === 7 });
  } catch {
    // Analytics is optional when storage is unavailable.
  }
}
