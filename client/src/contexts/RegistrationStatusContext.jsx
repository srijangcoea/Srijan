import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../services/apiConfig.js';

const DEFAULT_CLOSURE_MESSAGE =
  'Registrations are temporarily closed. Please check back later.';

const RegistrationStatusContext = createContext({
  registrationOpen: true,
  closureMessage: DEFAULT_CLOSURE_MESSAGE,
  updatedBy: null,
  updatedAt: null,
  loading: true,
  refreshRegistrationStatus: async () => {},
  applyLocalSettingsUpdate: () => {},
});

export function RegistrationStatusProvider({ children }) {
  const [status, setStatus] = useState({
    registrationOpen: true,
    closureMessage: DEFAULT_CLOSURE_MESSAGE,
    updatedBy: null,
    updatedAt: null,
    loading: true,
  });

  const refreshRegistrationStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/settings/registration?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.success && json?.data) {
        setStatus({
          registrationOpen: json.data.registrationOpen !== false,
          closureMessage: json.data.closureMessage || DEFAULT_CLOSURE_MESSAGE,
          updatedBy: json.data.updatedBy || null,
          updatedAt: json.data.updatedAt || null,
          loading: false,
        });
        return;
      }
    } catch {
      // Keep current state if network is temporarily unreachable
    }
    setStatus((prev) => ({ ...prev, loading: false }));
  }, []);

  const applyLocalSettingsUpdate = useCallback((data) => {
    if (!data) return;
    setStatus((prev) => ({
      ...prev,
      registrationOpen:
        typeof data.registrationOpen === 'boolean'
          ? data.registrationOpen
          : prev.registrationOpen,
      closureMessage: data.closureMessage || prev.closureMessage,
      updatedBy: data.updatedBy ?? prev.updatedBy,
      updatedAt: data.updatedAt ?? new Date().toISOString(),
      loading: false,
    }));
  }, []);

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
        refreshRegistrationStatus,
        applyLocalSettingsUpdate,
      }}
    >
      {children}
    </RegistrationStatusContext.Provider>
  );
}

export function useRegistrationStatus() {
  return useContext(RegistrationStatusContext);
}
