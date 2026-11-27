import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import {
  TextInput,
  Button,
  ActivityIndicator,
} from 'react-native-paper';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { createUserWithEmailAndPassword } from 'firebase/auth';

import { doc, setDoc } from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import { useAppTheme } from '../context/ThemeContext';

export default function RegisterScreen({ navigation }) {
  const { theme } = useAppTheme();
  const colors = theme.colors;
  const styles = createStyles(colors);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      // Create Firebase account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );

      const user = userCredential.user;

      // Save student information in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        createdAt: new Date().toISOString(),
      });

      Alert.alert(
        'Success',
        'Your StudentHub account has been created!'
      );


    } catch (error) {
      console.log('Registration Error:', error);

      let message = 'Something went wrong. Please try again.';

      if (error.code === 'auth/email-already-in-use') {
        message = 'This email is already registered.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Please enter a valid email address.';
      } else if (error.code === 'auth/weak-password') {
        message = 'Please choose a stronger password.';
      }

      Alert.alert('Registration Failed', message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Logo */}
      <View style={styles.logo}>
        <MaterialCommunityIcons
          name="school"
          size={50}
          color="#FFFFFF"
        />
      </View>

      <Text style={styles.title}>Create Account</Text>

      <Text style={styles.subtitle}>
        Join StudentHub and start your journey
      </Text>

      {/* Full Name */}
      <TextInput
        label="Full Name"
        placeholder="Enter your full name"
        mode="outlined"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        left={<TextInput.Icon icon="account-outline" />}
        style={styles.input}
        outlineColor="#CBD5E1"
        activeOutlineColor="#6366F1"
        theme={theme}
      />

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
        placeholder="Create a password"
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

      {/* Confirm Password */}
      <TextInput
        label="Confirm Password"
        placeholder="Confirm your password"
        mode="outlined"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry={!showConfirmPassword}
        left={<TextInput.Icon icon="lock-check-outline" />}
        right={
          <TextInput.Icon
            icon={showConfirmPassword ? 'eye-off' : 'eye'}
            onPress={() =>
              setShowConfirmPassword(!showConfirmPassword)
            }
          />
        }
        style={styles.input}
        outlineColor="#CBD5E1"
        activeOutlineColor="#6366F1"
        theme={theme}
      />

      {/* Register Button */}
      <Button
        mode="contained"
        onPress={handleRegister}
        disabled={loading}
        style={styles.button}
        contentStyle={styles.buttonContent}
        labelStyle={styles.buttonText}
        buttonColor={colors.primary}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          'Create Account'
        )}
      </Button>

      {/* Login Link */}
      <View style={styles.loginContainer}>
        <Text style={styles.loginText}>
          Already have an account?
        </Text>

        <Text
          style={styles.loginLink}
          onPress={() => navigation.navigate('Login')}
        >
          {' '}Login
        </Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: 'colors.background',
    justifyContent: 'center',
    padding: 25,
    paddingVertical: 35,
  },

  logo: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: 'colors.primary',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 14,
    color: 'colors.onSurfaceVariant',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  input: {
    marginBottom: 15,
    backgroundColor: 'colors.surface',
  },

  button: {
    borderRadius: 12,
    marginTop: 12,
  },

  buttonContent: {
    height: 55,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
    marginBottom: 15,
  },

  loginText: {
    color: 'colors.onSurfaceVariant',
    fontSize: 14,
  },

  loginLink: {
    color: 'colors.primary',
    fontWeight: 'bold',
    fontSize: 14,
  },
});