'use client';

import * as React from 'react';

type AuthContextType = {
  isAuthenticated: boolean;
  userId: string | null;
  isLoading: boolean;
  login: (userId: string, pass: string) => boolean;
  logout: () => void;
};

export const SimpleAuthContext = React.createContext<AuthContextType | null>(null);

const AUTH_USER = 'sheth';
const AUTH_PASS = 'sheth123';
const AUTH_STORAGE_KEY = 'pennywise_auth_user';

export function useSimpleAuth(): AuthContextType {
  const [userId, setUserId] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (storedUser) {
        setUserId(storedUser);
      }
    } catch (error) {
      console.error('Could not read from session storage', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (id: string, pass: string): boolean => {
    if (id === AUTH_USER && pass === AUTH_PASS) {
      setUserId(id);
      sessionStorage.setItem(AUTH_STORAGE_KEY, id);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUserId(null);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    // Redirect is handled by the guard
  };

  const isAuthenticated = !!userId;

  return { isAuthenticated, userId, isLoading, login, logout };
}

// Custom hook to consume the context
export function useAuth() {
  const context = React.useContext(SimpleAuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
