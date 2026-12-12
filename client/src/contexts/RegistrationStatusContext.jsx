import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { API_BASE_URL } from '../services/apiConfig.js';

const DEFAULT_CLOSURE_MESSAGE =
  'Registrations are temporarily closed. Please check back later.';
const CLOSURE_MSG_KEY = 'srijan_closure_msg';

const RegistrationStatusContext = createContext({
  registrationOpen: true,
  closureMessage: DEFAULT_CLOSURE_MESSAGE,
  updatedBy: null,
  updatedAt: null,
  eventStatuses: {},
  loading: true,
  isEventRegistrationOpen: () => true,
  refreshRegistrationStatus: async () => {},
  applyLocalSettingsUpdate: () => {},
  setEventStatusLocal: () => {},
});

export function RegistrationStatusProvider({ children }) {
  const [status, setStatus] = useState({
    registrationOpen: true,
    closureMessage: DEFAULT_CLOSURE_MESSAGE,
    updatedBy: null,
    updatedAt: null,
    eventStatuses: {},
    loading: true,
  });

  const settingsSupportedRef = useRef(true);

  const refreshRegistrationStatus = useCallback(async () => {
    try {
      const ts = Date.now();
      const settingsPromise = settingsSupportedRef.current
        ? fetch(`${API_BASE_URL}/settings/registration?_t=${ts}`, {
            cache: 'no-store',
            headers: { 'Cache-Control': 'no-cache' },
          })
        : Promise.resolve(null);

      const eventsPromise = fetch(`${API_BASE_URL}/events?_t=${ts}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });

      const [settingsRes, eventsRes] = await Promise.allSettled([
        settingsPromise,
        eventsPromise,
      ]);

      let nextSettings = null;
      if (settingsRes.status === 'fulfilled' && settingsRes.value) {
        if (settingsRes.value.status === 404) {
          // Deployed backend does not yet expose /api/settings/registration; stop polling it
          settingsSupportedRef.current = false;
        } else if (settingsRes.value.ok) {
          const json = await settingsRes.value.json();
          if (json?.success && json?.data) {
            nextSettings = json.data;
          }
        }
      }

      let nextEventStatuses = null;
      let derivedOpenFromEvents = null;
      if (eventsRes.status === 'fulfilled' && eventsRes.value?.ok) {
        const evJson = await eventsRes.value.json();
        if (evJson?.success && Array.isArray(evJson?.data)) {
          nextEventStatuses = {};
          evJson.data.forEach((ev) => {
            const isOpen = ev.registrationOpen !== false;
            if (ev.slug) nextEventStatuses[ev.slug.toLowerCase()] = isOpen;
            if (ev.id) nextEventStatuses[ev.id.toLowerCase()] = isOpen;
            if (ev.code) nextEventStatuses[ev.code.toUpperCase()] = isOpen;
          });
          if (evJson.data.length > 0) {
            derivedOpenFromEvents = evJson.data.some((ev) => ev.registrationOpen !== false);
          }
        }
      }

      if (nextSettings || nextEventStatuses) {
        let localMsg = DEFAULT_CLOSURE_MESSAGE;
        try {
          localMsg = localStorage.getItem(CLOSURE_MSG_KEY) || DEFAULT_CLOSURE_MESSAGE;
        } catch {
          // ignore storage errors
        }

        setStatus((prev) => ({
          ...prev,
          registrationOpen: nextSettings
            ? nextSettings.registrationOpen !== false
            : derivedOpenFromEvents !== null
              ? derivedOpenFromEvents
              : prev.registrationOpen,
          closureMessage: nextSettings?.closureMessage || localMsg || prev.closureMessage,
          updatedBy: nextSettings ? nextSettings.updatedBy || null : prev.updatedBy,
          updatedAt: nextSettings ? nextSettings.updatedAt || null : prev.updatedAt,
          eventStatuses: nextEventStatuses || prev.eventStatuses,
          loading: false,
        }));
        return;
      }
    } catch {
      // Keep current state if network is temporarily unreachable
    }
    setStatus((prev) => ({ ...prev, loading: false }));
  }, []);

  const applyLocalSettingsUpdate = useCallback((data) => {
    if (!data) return;
    setStatus((prev) => {
      const nextGlobalOpen =
        typeof data.registrationOpen === 'boolean'
          ? data.registrationOpen
          : prev.registrationOpen;
      let nextEventStatuses = prev.eventStatuses;
      if (data.registrationOpen === true && prev.eventStatuses) {
        nextEventStatuses = Object.fromEntries(
          Object.keys(prev.eventStatuses).map((k) => [k, true])
        );
      }
      return {
        ...prev,
        registrationOpen: nextGlobalOpen,
        closureMessage: data.closureMessage || prev.closureMessage,
        updatedBy: data.updatedBy ?? prev.updatedBy,
        updatedAt: data.updatedAt ?? new Date().toISOString(),
        eventStatuses: nextEventStatuses,
        loading: false,
      };
    });
  }, []);

  const setEventStatusLocal = useCallback((event, isOpen) => {
    if (!event) return;
    setStatus((prev) => {
      const updated = { ...prev.eventStatuses };
      if (event.slug) updated[event.slug.toLowerCase()] = isOpen;
      if (event.id) updated[event.id.toLowerCase()] = isOpen;
      if (event.code) updated[event.code.toUpperCase()] = isOpen;
      return { ...prev, eventStatuses: updated };
    });
  }, []);

  const isEventRegistrationOpen = useCallback(
    (event) => {
      if (!status.registrationOpen) return false;
      if (!event) return true;
      if (typeof event === 'string') {
        const keyLower = event.toLowerCase();
        const keyUpper = event.toUpperCase();
        if (keyLower in status.eventStatuses) return status.eventStatuses[keyLower];
        if (keyUpper in status.eventStatuses) return status.eventStatuses[keyUpper];
        return true;
      }
      if (event.registrationOpen === false) return false;
      const slugKey = (event.slug || event.id || '').toLowerCase();
      const codeKey = (event.code || '').toUpperCase();
      if (slugKey && slugKey in status.eventStatuses) return status.eventStatuses[slugKey];
      if (codeKey && codeKey in status.eventStatuses) return status.eventStatuses[codeKey];
      return true;
    },
    [status.registrationOpen, status.eventStatuses]
  );

  useEffect(() => {
    refreshRegistrationStatus();

    const handleFocus = () => {
      refreshRegistrationStatus();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshRegistrationStatus();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    // Poll every 15s so live status changes reflect without reload
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshRegistrationStatus();
      }
    }, 15000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      clearInterval(interval);
    };
  }, [refreshRegistrationStatus]);

  return (
    <RegistrationStatusContext.Provider
      value={{
        ...status,
        isEventRegistrationOpen,
        refreshRegistrationStatus,
        applyLocalSettingsUpdate,
        setEventStatusLocal,
      }}
    >
      {children}
    </RegistrationStatusContext.Provider>
  );
}

export function useRegistrationStatus() {
  return useContext(RegistrationStatusContext);
}
