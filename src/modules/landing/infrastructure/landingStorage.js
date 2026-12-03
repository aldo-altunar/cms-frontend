import { normalizeLandingConfig } from '../domain/landingConfig';

const CACHE_KEY = 'cms-landing-config';
const PENDING_KEY = 'cms-landing-pending';

export function readCachedLanding() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? normalizeLandingConfig(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function hasPendingLanding() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PENDING_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeCachedLanding(config, pending) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(config));
    window.localStorage.setItem(PENDING_KEY, pending ? 'true' : 'false');
    return true;
  } catch {
    return false;
  }
}
