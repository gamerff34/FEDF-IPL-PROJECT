const CORS_PROXY = 'https://api.allorigins.win/raw?url=';
const API_BASE = 'https://ipl-okn0.onrender.com';
const USE_DEV_PROXY = process.env.NODE_ENV === 'development';

export function buildApiUrl(path) {
  return USE_DEV_PROXY
    ? path
    : `${CORS_PROXY}${encodeURIComponent(`${API_BASE}${path}`)}`;
}
