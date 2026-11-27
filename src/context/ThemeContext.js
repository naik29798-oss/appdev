import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  MD3LightTheme,
  MD3DarkTheme,
} from 'react-native-paper';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  // Load saved theme
  useEffect(() => {

    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('appTheme');

        if (savedTheme === 'dark') {
          setIsDarkMode(true);
        }

      } catch (error) {
        console.log('Theme loading error:', error);
      } finally {
        setIsThemeLoaded(true);
      }
    };

    loadTheme();

  }, []);

  // Toggle theme and save preference
  const toggleTheme = async () => {

    const newTheme = !isDarkMode;

    setIsDarkMode(newTheme);

    try {
      await AsyncStorage.setItem(
        'appTheme',
        newTheme ? 'dark' : 'light'
      );
    } catch (error) {
      console.log('Theme saving error:', error);
    }
  };

  const theme = isDarkMode
    ? {
        ...MD3DarkTheme,
        colors: {
          ...MD3DarkTheme.colors,
          primary: '#818CF8',
        },
      }
    : {
        ...MD3LightTheme,
        colors: {
          ...MD3LightTheme.colors,
          primary: '#6366F1',
        },
      };

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        toggleTheme,
        theme,
        isThemeLoaded,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}