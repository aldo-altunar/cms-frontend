'use client';

import { useEffect, useSyncExternalStore } from 'react';

function getTheme() {
  try {
    const saved = window.localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  } catch {
    return 'dark';
  }
  return 'dark';
}

function getServerTheme() {
  return 'dark';
}

function subscribeTheme(callback) {
  window.addEventListener('storage', callback);
  window.addEventListener('portfolio-theme-updated', callback);
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  if (mediaQuery) {
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', callback);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(callback);
    }
  }
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('portfolio-theme-updated', callback);
    if (mediaQuery) {
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', callback);
      } else if (typeof mediaQuery.removeListener === 'function') {
        mediaQuery.removeListener(callback);
      }
    }
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [theme]);

  const toggleTheme = () => {
    try {
      window.localStorage.setItem('portfolio-theme', theme === 'dark' ? 'light' : 'dark');
    } catch {
      // Ignorar si el almacenamiento local esta restringido
    }
    window.dispatchEvent(new Event('portfolio-theme-updated'));
  };

  return [theme, toggleTheme];
}
