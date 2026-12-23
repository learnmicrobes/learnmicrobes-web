import { devicePreferences } from './studyStorage';

export const consentKey = 'learnmicrobes_analytics_v1';
export const visitKey = 'learnmicrobes_visit_days';
const changed = 'learnmicrobes_privacy_changed';
let storageFailed = false;
export type Choice = 'unset' | 'allowed' | 'declined' | 'browser';

export function analyticsChoice(): Choice {
  if ((navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl ||
      navigator.doNotTrack === '1') return 'browser';
  if (storageFailed) return 'declined';
  const choice = devicePreferences.getItem(consentKey);
  // Default on without writing a consent record. Keep explicit refusals.
  return choice === 'declined' ? 'declined' : 'allowed';
}

export function clearAnalytics() {
  devicePreferences.removeItem(visitKey);
  try {
    for (const pair of document.cookie.split(';')) {
      const name = pair.split('=')[0].trim();
      if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
      for (const scope of ['', '; Domain=' + location.hostname, '; Domain=learnmicrobes.com']) {
        document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax' + scope;
      }
    }
  } catch { /* Access to cookies is optional. */ }
}

export function chooseAnalytics(value: 'allowed' | 'declined') {
  if (analyticsChoice() === 'browser') return false;
  const saved = devicePreferences.setItem(consentKey, value);
  // Some browsers allow reading an old opt-in while blocking edits.
  storageFailed = !saved;
  if (!saved || value === 'declined') {
    if (!saved) devicePreferences.removeItem(consentKey);
    clearAnalytics();
  }
  window.dispatchEvent(new Event(changed));
  return saved;
}

export function subscribePrivacy(callback: () => void) {
  const sync = (event: StorageEvent) => {
    if (!event.key || event.key === consentKey) callback();
  };
  window.addEventListener('storage', sync);
  window.addEventListener(changed, callback);
  window.addEventListener('pageshow', callback);
  window.addEventListener('focus', callback);
  return () => {
    window.removeEventListener('storage', sync);
    window.removeEventListener(changed, callback);
    window.removeEventListener('pageshow', callback);
    window.removeEventListener('focus', callback);
  };
}
