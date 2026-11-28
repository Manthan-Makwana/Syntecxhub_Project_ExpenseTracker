export const CONSENT_COOKIE_NAME = 'spendwise_consent';
export const CONSENT_STORAGE_KEY = 'spendwise_consent_prefs_v1';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

function readCookieValue(name) {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function getStoredConsent() {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            essential: true,
            preferences: Boolean(parsed.preferences),
            analytics: Boolean(parsed.analytics),
            updatedAt: parsed.updatedAt || null,
          };
        }
      }
    }
    const cookieVal = readCookieValue(CONSENT_COOKIE_NAME);
    if (cookieVal === 'all') {
      return { essential: true, preferences: true, analytics: true, updatedAt: null };
    }
    if (cookieVal === 'essential') {
      return { essential: true, preferences: false, analytics: false, updatedAt: null };
    }
  } catch {
    // Ignore storage/cookie read errors
  }
  return null;
}

export function saveConsentPreferences({ preferences = true, analytics = false }) {
  const payload = {
    essential: true,
    preferences: Boolean(preferences),
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  };

  if (typeof document !== 'undefined') {
    const mode = payload.analytics ? 'all' : payload.preferences ? 'preferences' : 'essential';
    const secureFlag =
      typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(mode)}; path=/; max-age=${ONE_YEAR_SECONDS}; SameSite=Lax${secureFlag}`;
  }

  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Ignore storage write errors
  }

  return payload;
}
