import React from 'react';

import { PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

import AppNavigator from './src/navigation/AppNavigator';

import { ThemeProvider, useAppTheme } from './src/context/ThemeContext';

function MainApp() {

  const { theme, isThemeLoaded, isDarkMode } = useAppTheme();

  if (!isThemeLoaded) {
    return null;
  }

  return (
    <PaperProvider theme={theme}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <AppNavigator />
    </PaperProvider>
  );
}

export default function App() {

  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );

}