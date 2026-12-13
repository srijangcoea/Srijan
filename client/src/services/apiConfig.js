/**
 * Unified API Base URL configuration for both Public Registration & Admin Portal.
 * Guarantees registration submissions and admin queries always target the same backend.
 */
const envApi = typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL;
const isDev = typeof import.meta !== 'undefined' && import.meta.env?.DEV;

const rawApiUrl =
  (envApi && envApi.trim()) ||
  (isDev ? '/api' : 'https://srijan-p9wu.onrender.com');

export const formatApiBase = (url) => {
  if (!url || !url.trim()) return '/api';
  const clean = url.trim().replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
};

if (!isDev && !/^\/(?!\/)/.test(rawApiUrl) && !rawApiUrl.startsWith('https://')) {
  throw new Error('Production API requires HTTPS');
}

export const API_BASE_URL = formatApiBase(rawApiUrl);
