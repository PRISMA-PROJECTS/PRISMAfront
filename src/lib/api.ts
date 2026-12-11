const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim();

function normalizeBaseUrl(url: string): string {
  if (!url) return '';
  let cleaned = url.replace(/\/+$/, '');
  if (cleaned.endsWith('/api')) {
    cleaned = cleaned.slice(0, -4);
  }
  return cleaned;
}

export const API_BASE_URL = normalizeBaseUrl(rawBaseUrl);

export function buildApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!API_BASE_URL) {
    return normalizedPath;
  }
  return `${API_BASE_URL}${normalizedPath}`;
}

export function getApiCredentialsMode(targetUrl: string): RequestCredentials {
  if (!API_BASE_URL || targetUrl.startsWith('/')) {
    return 'same-origin';
  }
  if (typeof window !== 'undefined') {
    try {
      const parsed = new URL(targetUrl, window.location.origin);
      if (parsed.origin === window.location.origin) {
        return 'same-origin';
      }
    } catch {
      return 'omit';
    }
  }
  return 'omit';
}

export function buildAuthHeaders(
  token: string,
  existingHeaders?: HeadersInit
): Headers {
  const headers = new Headers(existingHeaders);
  headers.set('Authorization', `Bearer ${token}`);
  headers.set('X-Firebase-Auth', token);
  return headers;
}
