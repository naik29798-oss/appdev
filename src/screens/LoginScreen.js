import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';

import {
  TextInput,
  Button,
  ActivityIndicator,
} from 'react-native-paper';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { signInWithEmailAndPassword } from 'firebase/auth';

import { auth } from '../services/firebaseConfig';
import { useAppTheme } from '../context/ThemeContext';

export default function LoginScreen({ navigation }) {
  const { theme } = useAppTheme();
  const colors = theme.colors;
  const styles = createStyles(colors);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );


    } catch (error) {
      console.log('Login Error:', error);

      let message = 'Unable to login. Please try again.';

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        message = 'Incorrect email or password.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Please enter a valid email address.';
      } else if (error.code === 'auth/too-many-requests') {
        message = 'Too many attempts. Please try again later.';
      }

      Alert.alert('Login Failed', message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>

        {/* Logo */}
        <View style={styles.logo}>
          <MaterialCommunityIcons
            name="school"
            size={55}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.title}>Welcome Back!</Text>

        <Text style={styles.subtitle}>
          Login to continue to StudentHub
        </Text>

        {/* Email */}
        <TextInput
          label="Email Address"
          placeholder="Enter your email"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          left={<TextInput.Icon icon="email-outline" />}
          style={styles.input}
          outlineColor="#CBD5E1"
          activeOutlineColor="#6366F1"
          theme={theme}
        />

        {/* Password */}
        <TextInput
          label="Password"
          placeholder="Enter your password"
          mode="outlined"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          left={<TextInput.Icon icon="lock-outline" />}
          right={
            <TextInput.Icon
              icon={showPassword ? 'eye-off' : 'eye'}
              onPress={() => setShowPassword(!showPassword)}
            />
          }
          style={styles.input}
          outlineColor="#CBD5E1"
          activeOutlineColor="#6366F1"
          theme={theme}
        />

        {/* Login Button */}
        <Button
          mode="contained"
          onPress={handleLogin}
          disabled={loading}
          style={styles.loginButton}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonText}
          buttonColor={colors.primary}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            'Login'
          )}
        </Button>

        {/* Register */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>
            Don't have an account?
          </Text>

          <Text
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
          >
            {' '}Register
          </Text>
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'colors.background',
    justifyContent: 'center',
    padding: 25,
  },

  content: {
    width: '100%',
  },

  logo: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: 'colors.primary',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 25,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 15,
    color: 'colors.onSurfaceVariant',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 30,
  },

  input: {
    marginBottom: 15,
    backgroundColor: 'colors.surface',
  },

  loginButton: {
    borderRadius: 12,
    marginTop: 15,
  },

  buttonContent: {
    height: 55,
  },

  buttonText: {
    fontSize: 17,
    fontWeight: 'bold',
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },

  registerText: {
    color: 'colors.onSurfaceVariant',
    fontSize: 14,
  },

  registerLink: {
    color: 'colors.primary',
    fontWeight: 'bold',
    fontSize: 14,
  },
});