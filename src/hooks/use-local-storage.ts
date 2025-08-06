"use client";

import { useState, useEffect, useMemo } from 'react';
import { useSimpleAuth } from '@/hooks/use-simple-auth';

// A custom hook for using localStorage with SSR support and user-scoping
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const { userId } = useSimpleAuth();
  
  const userKey = useMemo(() => {
    if (!userId) return key; // Fallback for when user is not logged in
    return `pennywise_${userId}_${key}`;
  }, [userId, key]);


  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(userKey);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    if(!userId) {
      console.error("Cannot set value: user not authenticated.");
      return;
    }
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(userKey, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !userId) return;

    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea === window.localStorage && event.key === userKey) {
        try {
          setStoredValue(event.newValue ? JSON.parse(event.newValue) : initialValue);
        } catch (error) {
          console.error(`Error parsing storage change for key "${userKey}":`, error);
        }
      }
    };
    
    // Set the initial value from localStorage when the component mounts on the client
    try {
      const item = window.localStorage.getItem(userKey);
      if (item) {
        const parsedItem = JSON.parse(item);
        if (JSON.stringify(parsedItem) !== JSON.stringify(storedValue)) {
          setStoredValue(parsedItem);
        }
      } else {
        setStoredValue(initialValue);
      }
    } catch (error) {
      console.error(error);
    }
    
    window.addEventListener('storage', handleStorageChange);

    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userKey, userId]);

  return [storedValue, setValue];
}

export default useLocalStorage;
