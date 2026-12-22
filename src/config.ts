const rawApiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '');

export const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return 'http://localhost:3001';
  }
})();
