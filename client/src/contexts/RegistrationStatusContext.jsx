import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { events } from '../data/events.js';
import { API_BASE_URL } from '../services/apiConfig.js';

const DEFAULT_CLOSURE_MESSAGE =
  'Registrations are temporarily closed. Please check back later.';


const RegistrationStatusContext = createContext({
  registrationOpen: false,
  closureMessage: DEFAULT_CLOSURE_MESSAGE,
  updatedBy: null,
  updatedAt: null,
  eventStatuses: {},
  loading: true,
  isEventRegistrationOpen: () => false,
  refreshRegistrationStatus: async () => {},
  applyLocalSettingsUpdate: () => {},
  setEventStatusLocal: () => {},
});

export function RegistrationStatusProvider({ children }) {
  const [status, setStatus] = useState({
    registrationOpen: false,
    closureMessage: DEFAULT_CLOSURE_MESSAGE,
    updatedBy: null,
    updatedAt: null,
    eventStatuses: {},
    loading: true,
  });

  const revision = useRef(0);
  const settingsSupportedRef = useRef(true);

  const refreshRegistrationStatus = useCallback(async () => {
    const current = ++revision.current;
    try {
      if (settingsSupportedRef.current) {
        const response = await fetch(API_BASE_URL + '/settings/registration', { cache: 'no-store' });
        if (response.status === 404) {
          settingsSupportedRef.current = false;
        } else if (response.ok) {
          const { success, data } = await response.json();
          if (success && Array.isArray(data?.openEventIds)) {
            if (current !== revision.current) return;
            const open = new Set(data.openEventIds);
            const eventStatuses = {};
            for (const event of events) {
              const active = open.has(event.id);
              eventStatuses[event.id.toLowerCase()] = active;
              if (event.code) eventStatuses[event.code.toUpperCase()] = active;
            }
            setStatus((prev) => ({
              ...prev,
              eventStatuses,
              loading: false,
              registrationOpen: data.registrationOpen === true,
              closureMessage: data.closureMessage || DEFAULT_CLOSURE_MESSAGE,
            }));
            return;
          }
        }
      }

      // Fallback when /settings/registration is unavailable (e.g. 404 on older backend)
      const eventsResponse = await fetch(API_BASE_URL + '/events', { cache: 'no-store' });
      if (!eventsResponse.ok) throw new Error();
      const evJson = await eventsResponse.json();
      if (!evJson?.success || !Array.isArray(evJson?.data)) throw new Error();
      if (current !== revision.current) return;

      const eventStatuses = {};
      let anyOpen = false;
      for (const ev of evJson.data) {
        const isOpen = ev.registrationOpen !== false;
        if (isOpen) anyOpen = true;
        if (ev.slug) eventStatuses[ev.slug.toLowerCase()] = isOpen;
        if (ev.id) eventStatuses[ev.id.toLowerCase()] = isOpen;
        if (ev.code) eventStatuses[ev.code.toUpperCase()] = isOpen;
      }
      setStatus((prev) => ({
        ...prev,
        eventStatuses,
        loading: false,
        registrationOpen: evJson.data.length > 0 ? anyOpen : prev.registrationOpen,
      }));
    } catch {
      if (current === revision.current) {
        setStatus((prev) => ({ ...prev, loading: false }));
      }
    }
  }, []);

  const applyLocalSettingsUpdate = useCallback((data) => {
    if (!data) return;
    revision.current++;
    setStatus((prev) => {
      const nextGlobalOpen =
        typeof data.registrationOpen === 'boolean'
          ? data.registrationOpen
          : prev.registrationOpen;
      return {
        ...prev,
        registrationOpen: nextGlobalOpen,
        closureMessage: data.closureMessage || prev.closureMessage,
        updatedBy: data.updatedBy ?? prev.updatedBy,
        updatedAt: data.updatedAt ?? new Date().toISOString(),
        loading: false,
      };
    });
  }, []);

  const setEventStatusLocal = useCallback((event, isOpen) => {
    if (!event) return;
    revision.current++;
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
        return false;
      }
      if (event.registrationOpen === false) return false;
      const slugKey = (event.slug || event.id || '').toLowerCase();
      const codeKey = (event.code || '').toUpperCase();
      if (slugKey && slugKey in status.eventStatuses) return status.eventStatuses[slugKey];
      if (codeKey && codeKey in status.eventStatuses) return status.eventStatuses[codeKey];
      return false;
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

    // Poll every 60s so live status changes reflect without excessive requests
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshRegistrationStatus();
      }
    }, 60000);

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
