"use client";

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './use-auth';

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const { user } = useAuth();
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  const getStorageKey = useCallback(() => {
    return user ? `${key}-${user.uid}` : key;
  }, [key, user]);


  useEffect(() => {
    if (typeof window === 'undefined' || !user) return;
    
    const storageKey = getStorageKey();
    let currentValue;
    try {
      currentValue = JSON.parse(
        window.localStorage.getItem(storageKey) || JSON.stringify(initialValue)
      );
    } catch (error) {
      currentValue = initialValue;
    }
    setStoredValue(currentValue);

  }, [key, user, initialValue, getStorageKey]);

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    if (typeof window === 'undefined' || !user) return;

    const storageKey = getStorageKey();
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(storageKey, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${storageKey}":`, error);
    }
  }, [getStorageKey, storedValue, user]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const storageKey = getStorageKey();
    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea === window.localStorage && event.key === storageKey) {
        try {
          setStoredValue(event.newValue ? JSON.parse(event.newValue) : initialValue);
        } catch (error) {
          console.error(`Error parsing storage change for key "${storageKey}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [getStorageKey, initialValue]);


  return [storedValue, setValue];
}

export default useLocalStorage;
