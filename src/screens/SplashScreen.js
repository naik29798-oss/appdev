import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';

export default function SplashScreen() {
  const { theme } = useAppTheme();
  const colors = theme.colors;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.logoContainer, { backgroundColor: colors.primary }]}>
        <MaterialCommunityIcons name="school" size={82} color="#FFFFFF" />
      </View>
      <Text style={[styles.title, { color: colors.onBackground }]}>StudentHub</Text>
      <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
        Your Learning, Your Journey
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoContainer: {
    width: 145, height: 145, borderRadius: 38,
    justifyContent: 'center', alignItems: 'center', marginBottom: 24,
  },
  title: { fontSize: 34, fontWeight: 'bold' },
  subtitle: { fontSize: 15, marginTop: 10 },
});
