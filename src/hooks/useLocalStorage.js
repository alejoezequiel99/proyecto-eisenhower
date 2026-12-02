// src/hooks/useLocalStorage.js
import { useState, useEffect } from 'react';

/**
 * Custom hook that synchronises a state value with localStorage.
 * @param {string} key Storage key.
 * @param {*} initialValue Initial value if nothing in storage.
 * @returns {[any, function]} [value, setter]
 */
export default function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn('useLocalStorage: error reading from localStorage', error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      const serialized = JSON.stringify(storedValue);
      window.localStorage.setItem(key, serialized);
    } catch (error) {
      console.warn('useLocalStorage: error writing to localStorage', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
