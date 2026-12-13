import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminLogin as apiLogin, endSession, clearAdminSession } from '../services/adminService.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'srijan_admin_token';
const ADMIN_KEY = 'srijan_admin_data';

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [expiresAt, setExpiresAt] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Remove credentials left by earlier versions, even on a public page.
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
    } catch { /* Storage may be disabled. */ }
    clearAdminSession();
  }, []);

  const login = useCallback(async (passwordOrEmail, maybePassword) => {
    setError(null);
    try {
      const res = await apiLogin(passwordOrEmail, maybePassword);
      setExpiresAt(res.expiresAt);
      setAdmin(res.admin);
      return res;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    endSession().catch(() => {});
    clearAdminSession();
    setExpiresAt(0);
    setAdmin(null);
  }, []);

  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(logout, Math.max(0, expiresAt - Date.now()));
    window.addEventListener('pagehide', logout);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', logout);
    };
  }, [expiresAt, logout]);

  const value = {
    admin,
    loading: false,
    error,
    isAuthenticated: !!admin,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
