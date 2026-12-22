const fallbackBaseUrl =
  import.meta.env.DEV || typeof window === 'undefined'
    ? 'http://localhost:3001'
    : window.location.origin;

const rawApiBaseUrl = import.meta.env.VITE_API_URL || fallbackBaseUrl;

export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '');

export const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return fallbackBaseUrl;
  }
})();
