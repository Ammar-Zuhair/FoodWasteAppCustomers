import { createContext, useContext, useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');

  const applyTheme = async (currentTheme) => {
    console.log('Applying theme:', currentTheme);

    // Apply class to <html> for Tailwind's darkMode: 'class'
    if (currentTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (Capacitor.isNativePlatform()) {
      try {
        // Status Bar Configuration - must overlay for safe-area
        await StatusBar.setOverlaysWebView({ overlay: true });
        await StatusBar.show();

        if (currentTheme === 'dark') {
          // Style.Dark means LIGHT icons (for dark backgrounds)
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: '#00000000' }); // Transparent
        } else {
          // Style.Light means DARK icons (for light backgrounds)
          await StatusBar.setStyle({ style: Style.Light });
          await StatusBar.setBackgroundColor({ color: '#00000000' }); // Transparent
        }
      } catch (e) {
        console.warn('StatusBar error:', e);
      }
    }
  };

  // Force light mode as default - ignore system preference
  useEffect(() => {
    // Check localStorage first
    const savedTheme = localStorage.getItem('consumer_theme');

    // Default to light mode (ignore system preference)
    const initialTheme = savedTheme || 'light';

    setTheme(initialTheme);
    applyTheme(initialTheme);

    // Force remove dark class on initial load if light mode
    if (initialTheme === 'light') {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#ffffff';
      document.body.style.color = '#0F172A';
    }

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      // Only auto-change if user hasn't set a preference
      if (!localStorage.getItem('consumer_theme')) {
        const newTheme = e.matches ? 'dark' : 'light';
        setTheme(newTheme);
        applyTheme(newTheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('consumer_theme', newTheme);
    applyTheme(newTheme);
  };

  // Follow system theme (reset preference)
  const followSystem = () => {
    localStorage.removeItem('consumer_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const systemTheme = prefersDark ? 'dark' : 'light';
    setTheme(systemTheme);
    applyTheme(systemTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, followSystem }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
