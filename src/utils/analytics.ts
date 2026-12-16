type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (command: 'event', eventName: string, params?: AnalyticsEventParams) => void;
  }
}

export const trackEvent = (eventName: string, params: AnalyticsEventParams = {}) => {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }

  window.gtag('event', eventName, params);
};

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
export function observeOffer(node: HTMLAnchorElement | null) {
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
  const key = 'learnmicrobes_visit_days';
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
