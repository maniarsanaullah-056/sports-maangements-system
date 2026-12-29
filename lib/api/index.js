import {clearAdminCache,invalidateAfterMutation} from './cache.js';
const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5100/api/v1';
export class ApiError extends Error {
  constructor(message, { code = 'REQUEST_FAILED', status = 0, details } = {}) {
    super(message); this.name = 'ApiError'; this.code = code; this.status = status; this.details = details;
  }
}
export function apiUrl(path, query = {}) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.includes('..')) throw new TypeError('Use a relative API path.');
  const url = new URL(base.replace(/\/$/, '') + path);
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  return url.toString();
}
export async function api(path, { method = 'GET', query, body, signal, response = 'json' } = {}) {
  const multipart = typeof FormData !== 'undefined' && body instanceof FormData;
  let res;
  try {
    res = await fetch(apiUrl(path, query), {
      method, credentials: 'include', cache: 'no-store', signal,
      headers: { Accept: response === 'blob' ? 'text/csv' : 'application/json', ...(body !== undefined && !multipart ? { 'Content-Type': 'application/json' } : {}) },
      ...(body !== undefined ? { body: multipart ? body : JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach the server. Check your connection and try again.', { code: 'NETWORK_ERROR' });
  }
  if (res.ok && response === 'blob') return { data: await res.blob(), meta: undefined };
  let payload;
  try { payload = await res.json(); }
  catch { throw new ApiError('The server returned an invalid response.', { code: 'INVALID_RESPONSE', status: res.status }); }
  if (!res.ok || payload?.success !== true) { if (res.status===401 && (path.startsWith('/admin/')||path.startsWith('/auth/'))) { clearAdminCache(); if(path.startsWith('/admin/')&&typeof window!=='undefined')window.dispatchEvent(new Event('sports:session-expired')); } throw new ApiError(payload?.error?.message || 'Request failed. Please try again.', {
    code: payload?.error?.code || 'REQUEST_FAILED', status: res.status, details: payload?.error?.details,
  });
  }
  if(method!=='GET'&&method!=='HEAD')invalidateAfterMutation(path);
  return { data: payload.data, meta: payload.meta };
}
