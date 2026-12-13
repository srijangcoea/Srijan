import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminLogin as apiLogin, getAdminProfile, endSession, invalidateAdminCache } from '../services/adminService.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'srijan_admin_token';
const ADMIN_KEY = 'srijan_admin_data';

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for existing session on mount
  useEffect(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    invalidateAdminCache();
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) {
      getAdminProfile()
        .then((res) => {
          setAdmin(res.data);
        })
        .catch(() => {
          sessionStorage.removeItem(TOKEN_KEY);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password, otp) => {
    setError(null);
    try {
      const res = await apiLogin(email, password, otp);
      sessionStorage.setItem(TOKEN_KEY, res.data.token);
      setAdmin(res.data.admin);
      return res;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    endSession().catch(() => {});
    sessionStorage.removeItem(TOKEN_KEY);
    invalidateAdminCache();
    setAdmin(null);
  }, []);

  useEffect(() => {
    if (!admin) return;
    try {
      const payload = sessionStorage.getItem(TOKEN_KEY).split('.')[1];
      const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
      const timer = setTimeout(logout, Math.max(0, exp * 1000 - Date.now()));
      return () => clearTimeout(timer);
    } catch { logout(); }
  }, [admin, logout]);

  const value = {
    admin,
    loading,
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
