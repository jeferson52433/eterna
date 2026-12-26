export type AnalyticsConsentState = 'unset' | 'accepted' | 'declined';

const CONSENT_KEY = 'eterna_analytics_consent_v1';
const BUFFER_KEY = 'eterna_analytics_events_v1';

export function getAnalyticsConsent(): AnalyticsConsentState {
  try {
    const val = window.localStorage.getItem(CONSENT_KEY);
    if (val === 'accepted' || val === 'declined') return val;
  } catch {
    // ignore storage errors
  }
  return 'unset';
}

export function setAnalyticsConsent(state: 'accepted' | 'declined'): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, state);
    if (state === 'declined') {
      window.localStorage.removeItem(BUFFER_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function trackEvent(name: string, meta?: Record<string, string | number>): void {
  if (getAnalyticsConsent() !== 'accepted') return;
  try {
    const raw = window.localStorage.getItem(BUFFER_KEY);
    const list = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
    list.push({
      name: name.slice(0, 60),
      ts: Date.now(),
      path: typeof window !== 'undefined' ? window.location.pathname.replace(/^\/gift\/.+$/, '/gift/:private') : '',
      ...(meta || {}),
    });
    const trimmed = list.slice(-50);
    window.localStorage.setItem(BUFFER_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
}
