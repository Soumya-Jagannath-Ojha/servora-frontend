import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const favicon = document.querySelector("link[rel*='icon']");
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      if (favicon) {
        favicon.href = '/favicon-dark.svg';
      }
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      if (favicon) {
        favicon.href = '/favicon-light.svg';
      }
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
