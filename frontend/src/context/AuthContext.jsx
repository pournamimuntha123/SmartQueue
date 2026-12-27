import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getCurrentUser, logoutUser } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('smartqueue_token'));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('smartqueue_user') || 'null');
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem('smartqueue_token')));

  const clearSession = () => {
    localStorage.removeItem('smartqueue_token');
    localStorage.removeItem('smartqueue_user');
    localStorage.removeItem('smartqueue_current_token');
    setToken(null);
    setUser(null);
  };

  const saveSession = (newToken, newUser) => {
    localStorage.setItem('smartqueue_token', newToken);
    localStorage.setItem('smartqueue_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  // Validate stored token with backend on initial load
  useEffect(() => {
    const storedToken = localStorage.getItem('smartqueue_token');
    if (!storedToken) {
      setAuthLoading(false);
      return;
    }

    getCurrentUser()
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('smartqueue_user', JSON.stringify(res.data));
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, []);

  // Listen for 401 events from Axios interceptor
  useEffect(() => {
    const onUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('smartqueue:unauthorized', onUnauthorized);
    return () => window.removeEventListener('smartqueue:unauthorized', onUnauthorized);
  }, []);

  const login = async (email, password) => {
    const res = await loginUser(email, password);
    localStorage.removeItem('smartqueue_current_token');
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (formData) => {
    const res = await registerUser(formData);
    localStorage.removeItem('smartqueue_current_token');
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      if (token) {
        await logoutUser();
      }
    } catch {
      // Ignore network errors during logout
    } finally {
      clearSession();
    }
  };

  const hasRole = (...roles) => {
    return Boolean(user && roles.includes(user.role));
  };

  const getHomeRouteForRole = (role = user?.role) => {
    switch (role) {
      case 'ADMIN':
        return '/admin';
      case 'STAFF':
        return '/staff';
      case 'CUSTOMER':
      default:
        return '/dashboard';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        hasRole,
        getHomeRouteForRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
