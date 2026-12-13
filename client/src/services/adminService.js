/**
 * SRIJAN 2026 ADMIN — SERVICE LAYER
 * Centralized API calls with in-memory SWR caching,
 * request deduplication, and instant cache invalidation on mutations.
 * ============================================================================
 */

import { events as defaultEvents } from '../data/events.js';
import { API_BASE_URL as API_BASE } from './apiConfig.js';

// Keep the short-lived credential out of browser storage.
let token;
export function clearAdminSession() {
  token = undefined;
  invalidateAdminCache();
}

const getAuthHeaders = () => {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (res) => {
  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    if (res.status === 502 || res.status === 503 || res.status === 504) {
      throw new Error('Backend server is waking up or temporarily unavailable. Please try again in a few seconds.');
    }
    throw new Error(`Unexpected server response (HTTP ${res.status}).`);
  }
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
};

// ─── Lightweight SWR Cache & In-flight Deduplication ────────────────────────
const MEMORY_CACHE = new Map();
const IN_FLIGHT = new Map();
const CACHE_PREFIX = 'srijan_adm_v1_';
const DEFAULT_TTL_MS = 20_000; // Fresh window: 20s

export function getCachedData(key) {
  return MEMORY_CACHE.get(key)?.data ?? null;
}

function setCachedData(key, data) {
  const entry = { data, ts: Date.now() };
  MEMORY_CACHE.set(key, entry);
}

export function invalidateAdminCache(...keys) {
  if (keys.length === 0) {
    MEMORY_CACHE.clear();
    IN_FLIGHT.clear();
    try {
      Object.keys(sessionStorage).forEach((k) => {
        if (k.startsWith(CACHE_PREFIX)) sessionStorage.removeItem(k);
      });
    } catch {
      // Ignore
    }
    return;
  }
  keys.forEach((key) => {
    MEMORY_CACHE.delete(key);
    try {
      sessionStorage.removeItem(CACHE_PREFIX + key);
    } catch {
      // Ignore
    }
  });
}

async function cachedFetch(key, fetcher, { force = false, ttl = DEFAULT_TTL_MS } = {}) {
  const existing = MEMORY_CACHE.get(key);
  if (!force && existing && Date.now() - existing.ts < ttl) {
    MEMORY_CACHE.set(key, existing);
    return existing.data;
  }

  if (!force && IN_FLIGHT.has(key)) {
    return IN_FLIGHT.get(key);
  }

  const promise = fetcher()
    .then((res) => {
      if (IN_FLIGHT.get(key) === promise) setCachedData(key, res);
      return res;
    })
    .finally(() => {
      if (IN_FLIGHT.get(key) === promise) IN_FLIGHT.delete(key);
    });

  IN_FLIGHT.set(key, promise);
  return promise;
}

// ─── Auth ──────────────────────────────────────────────
export const adminLogin = async (email, password, otp) => {
  invalidateAdminCache();
  let res;
  try {
    res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, otp }),
    });
  } catch {
    throw new Error(`Unable to reach backend server (${API_BASE}). Please check that the server is running and try again.`);
  }
  const result = await handleResponse(res);
  token = result.data.token;
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return { admin: result.data.admin, expiresAt: JSON.parse(atob(payload)).exp * 1000 };
};

export const endSession = () => fetch(API_BASE + '/admin/logout', {
  method: 'POST', headers: getAuthHeaders(), body: '{}', keepalive: true,
});

export const getAdminProfile = async () => {
  const res = await fetch(`${API_BASE}/admin/me`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

// ─── Dashboard ─────────────────────────────────────────
export const getDashboardStats = (opts = {}) =>
  cachedFetch(
    'dashboard',
    async () => {
      const res = await fetch(`${API_BASE}/admin/dashboard`, {
        headers: getAuthHeaders(),
      });
      return handleResponse(res);
    },
    opts
  );

// ─── Registrations ─────────────────────────────────────
export async function authorizeExport(format, report, count) {
  const response = await fetch(API_BASE + '/admin/exports', {
    method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ format, report, count }),
    cache: 'no-store',
  });
  const result = await handleResponse(response);
  if (!result.success) throw new Error('Export denied');
}

async function readPages(path, params = new URLSearchParams()) {
  const session = token;
  const rows = [];
  let cursor;
  do {
    if (!session || token !== session) throw new Error('Session expired');
    if (cursor) params.set('before', cursor);
    const response = await fetch(API_BASE + path + '?' + params, {
      headers: getAuthHeaders(), cache: 'no-store',
    });
    const page = await handleResponse(response);
    if (token !== session) throw new Error('Session expired');
    rows.push(...page.data);
    cursor = page.nextCursor;
  } while (cursor);
  if (path.endsWith('attendance')) rows.sort((a,b) => new Date(b.markedAt) - new Date(a.markedAt));
  else rows.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  return { success: true, count: rows.length, data: rows };
}

export const getAllRegistrations = async (filters = {}, opts = {}) => {
  const hasFilters = Boolean(filters.eventId || filters.search || filters.type);
  if (!hasFilters) {
    return cachedFetch(
      'registrations',
      () => readPages('/registrations'),
      opts
    );
  }

  const params = new URLSearchParams();
  if (filters.eventId) params.set('eventId', filters.eventId);
  if (filters.search) params.set('search', filters.search);
  if (filters.type) params.set('type', filters.type);

  return readPages('/registrations', params);
};

export const getRegistrationById = async (id) => {
  const res = await fetch(`${API_BASE}/registrations/${id}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

export const updateRegistrationStatus = async (id, status, rejectionReason) => {
  const res = await fetch(`${API_BASE}/admin/registrations/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status, rejectionReason }),
  });
  const data = await handleResponse(res);
  invalidateAdminCache('registrations', 'dashboard');
  return data;
};

export const bulkUpdateStatus = async (ids, status, rejectionReason) => {
  const res = await fetch(`${API_BASE}/admin/registrations/bulk-status`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ids, status, rejectionReason }),
  });
  const data = await handleResponse(res);
  invalidateAdminCache('registrations', 'dashboard');
  return data;
};

export const bulkDeleteRegistrations = async (ids) => {
  const res = await fetch(`${API_BASE}/admin/registrations/bulk-delete`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ids }),
  });
  const data = await handleResponse(res);
  // Optimistically prune deleted IDs from cached registrations
  const cachedRegs = getCachedData('registrations');
  if (cachedRegs?.data && Array.isArray(cachedRegs.data)) {
    const idSet = new Set(ids);
    setCachedData('registrations', {
      ...cachedRegs,
      data: cachedRegs.data.filter((r) => !idSet.has(r._id) && !idSet.has(r.registrationId)),
    });
  }
  invalidateAdminCache('dashboard', 'attendance');
  return data;
};

export const deleteRegistration = async (id) => {
  const res = await fetch(`${API_BASE}/registrations/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await handleResponse(res);
  const cachedRegs = getCachedData('registrations');
  if (cachedRegs?.data && Array.isArray(cachedRegs.data)) {
    setCachedData('registrations', {
      ...cachedRegs,
      data: cachedRegs.data.filter((r) => r._id !== id && r.registrationId !== id),
    });
  }
  invalidateAdminCache('dashboard', 'attendance');
  return data;
};

// ─── Attendance ────────────────────────────────────────
export const markAttendance = async (registrationId, present = true) => {
  const res = await fetch(`${API_BASE}/admin/attendance/mark`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ registrationId, present }),
  });
  const data = await handleResponse(res);
  // Patch cached attendance immediately so navigating away & back is instant
  const cachedAtt = getCachedData('attendance');
  if (cachedAtt?.data && Array.isArray(cachedAtt.data)) {
    const idx = cachedAtt.data.findIndex(
      (a) => a.registrationId === registrationId || a.registration_id === registrationId
    );
    const updatedList = [...cachedAtt.data];
    const nowIso = new Date().toISOString();
    if (idx >= 0) {
      updatedList[idx] = { ...updatedList[idx], present, markedAt: nowIso };
    } else {
      updatedList.push({ registrationId, present, markedAt: nowIso });
    }
    setCachedData('attendance', { ...cachedAtt, data: updatedList });
  }
  invalidateAdminCache('attendanceStats', 'dashboard');
  return data;
};

export const getAttendance = async (filters = {}, opts = {}) => {
  const hasFilters = Boolean(filters.eventId || filters.search);
  if (!hasFilters) {
    return cachedFetch(
      'attendance',
      () => readPages('/admin/attendance'),
      opts
    );
  }

  const params = new URLSearchParams();
  if (filters.eventId) params.set('eventId', filters.eventId);
  if (filters.search) params.set('search', filters.search);

  return readPages('/admin/attendance', params);
};

export const getAttendanceStats = (opts = {}) =>
  cachedFetch(
    'attendanceStats',
    async () => {
      const res = await fetch(`${API_BASE}/admin/attendance/stats`, {
        headers: getAuthHeaders(),
      });
      return handleResponse(res);
    },
    opts
  );

// ─── Activity Log ──────────────────────────────────────
export const getActivityLog = async (page = 1, limit = 50, opts = {}) => {
  if (page === 1 && limit === 25) {
    return cachedFetch(
      'activityLog_p1',
      async () => {
        const res = await fetch(`${API_BASE}/admin/activity-log?page=1&limit=25`, {
          headers: getAuthHeaders(),
        });
        return handleResponse(res);
      },
      opts
    );
  }
  const res = await fetch(`${API_BASE}/admin/activity-log?page=${page}&limit=${limit}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

// ─── Event Management ──────────────────────────────────
export const getAdminEvents = async (opts = {}) =>
  cachedFetch(
    'events',
    async () => {
      try {
        const res = await fetch(`${API_BASE}/events`, {
          headers: getAuthHeaders(),
        });
        return await handleResponse(res);
      } catch {
        return { success: true, data: defaultEvents };
      }
    },
    opts
  );

export const updateAdminEvent = async (id, data) => {
  const res = await fetch(`${API_BASE}/events/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(Object.fromEntries(
      ['date','venue','prizePool','registrationDeadline','registrationOpen','minTeamSize','maxTeamSize']
        .filter(key => key in data).map(key => [key, data[key]])
    )),
  });
  const result = await handleResponse(res);
  const cachedEvents = getCachedData('events');
  if (cachedEvents?.data && Array.isArray(cachedEvents.data)) {
    setCachedData('events', {
      ...cachedEvents,
      data: cachedEvents.data.map((ev) =>
        ev._id === id || ev.id === id || ev.code === id ? { ...ev, ...data } : ev
      ),
    });
  }
  return result;
};

// ─── Registration Control Settings ──────────────────────────────────────────
let settingsApiSupported = true;
const CLOSURE_MSG_STORAGE_KEY = 'srijan_closure_msg';

const getFallbackClosureMsg = () => {
  try {
    return (
      localStorage.getItem(CLOSURE_MSG_STORAGE_KEY) ||
      'Registrations are temporarily closed. Please check back later.'
    );
  } catch {
    return 'Registrations are temporarily closed. Please check back later.';
  }
};

export const getRegistrationSettings = async () => {
  if (settingsApiSupported) {
    const res = await fetch(`${API_BASE}/settings/registration?_t=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (res.status !== 404) {
      return handleResponse(res);
    }
    settingsApiSupported = false;
  }

  // Fallback for backends without /api/settings/registration: derive from /api/events
  const eventsRes = await getAdminEvents({ force: true });
  const list = Array.isArray(eventsRes?.data) ? eventsRes.data : [];
  const anyOpen = list.length > 0 ? list.some((ev) => ev.registrationOpen !== false) : true;
  return {
    success: true,
    data: {
      registrationOpen: anyOpen,
      closureMessage: getFallbackClosureMsg(),
      updatedBy: null,
      updatedAt: new Date().toISOString(),
    },
  };
};

export const updateRegistrationSettings = async (payload) => {
  if (settingsApiSupported) {
    const res = await fetch(`${API_BASE}/admin/settings/registration`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (res.status !== 404) {
      const data = await handleResponse(res);
      invalidateAdminCache('dashboard', 'events');
      return data;
    }
    settingsApiSupported = false;
  }

  // Fallback for backends without /api/admin/settings/registration: toggle all events via /api/events/:id
  if (typeof payload.closureMessage === 'string') {
    try {
      localStorage.setItem(
        CLOSURE_MSG_STORAGE_KEY,
        payload.closureMessage.trim() || 'Registrations are temporarily closed. Please check back later.'
      );
    } catch {
      // ignore storage errors
    }
  }

  let nextOpen = true;
  if (typeof payload.registrationOpen === 'boolean') {
    nextOpen = payload.registrationOpen;
    const eventsRes = await getAdminEvents({ force: true });
    const list = Array.isArray(eventsRes?.data) ? eventsRes.data : [];
    await Promise.all(
      list.map((ev) =>
        updateAdminEvent(ev._id || ev.slug || ev.id || ev.code, {
          registrationOpen: nextOpen,
        })
      )
    );
  } else {
    const current = await getRegistrationSettings();
    nextOpen = current?.data?.registrationOpen !== false;
  }

  invalidateAdminCache('dashboard', 'events');
  return {
    success: true,
    data: {
      registrationOpen: nextOpen,
      closureMessage: payload.closureMessage || getFallbackClosureMsg(),
      updatedBy: 'Admin',
      updatedAt: new Date().toISOString(),
    },
  };
};

// ─── Pre-warm all core admin datasets in parallel ───────────────────────────
export const prefetchAdminData = () => {
  Promise.allSettled([
    getDashboardStats(),
    getAllRegistrations(),
    getAdminEvents(),
    getAttendance(),
  ]);
};
