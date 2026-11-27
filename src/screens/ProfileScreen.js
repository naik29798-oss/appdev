import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import { useAppTheme } from '../context/ThemeContext';

export default function ProfileScreen() {
  const { isDarkMode, toggleTheme, theme } = useAppTheme();

  const [studentName, setStudentName] = useState('Loading...');
  const [studentEmail, setStudentEmail] = useState('');

  const colors = theme.colors;
  const styles = createStyles(colors);

  useEffect(() => {
    const fetchStudentDetails = async () => {
      try {
        const user = auth.currentUser;

        if (user) {
          const userDoc = await getDoc(doc(db, 'users', user.uid));

          if (userDoc.exists()) {
            setStudentName(userDoc.data().name);
          }

          setStudentEmail(user.email || '');
        }
      } catch (error) {
        console.log('Error fetching student details:', error);
      }
    };

    fetchStudentDetails();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (error) {
              Alert.alert('Error', 'Unable to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const menuItems = [
    { id: '1', title: 'Edit Profile', icon: 'account-edit' },
    { id: '2', title: 'Personal Information', icon: 'card-account-details' },
    { id: '3', title: 'Notifications', icon: 'bell-outline' },
    { id: '5', title: 'Help & Support', icon: 'help-circle-outline' },
  ];

  return (
    <ScrollView style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.subtitle}>
          Manage your StudentHub account
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileIcon}>
          <MaterialCommunityIcons
            name="account"
            size={65}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.name}>{studentName}</Text>

        <Text style={styles.email}>
          {studentEmail || 'No email available'}
        </Text>

        <Text style={styles.role}>Student Account</Text>
      </View>

      <Text style={styles.sectionTitle}>Account Settings</Text>

      {menuItems.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.menuItem}
          onPress={() => {
            Alert.alert(item.title, 'This feature will be available soon.');
          }}
        >
          <View style={styles.menuIcon}>
            <MaterialCommunityIcons
              name={item.icon}
              size={23}
              color={colors.primary}
            />
          </View>

          <Text style={styles.menuText}>{item.title}</Text>

          <MaterialCommunityIcons
            name="chevron-right"
            size={24}
            color={colors.onSurfaceVariant}
          />
        </TouchableOpacity>
      ))}

      {/* Appearance Setting */}

      <View style={styles.menuItem}>
        <View style={styles.menuIcon}>
          <MaterialCommunityIcons
            name="theme-light-dark"
            size={23}
            color={colors.primary}
          />
        </View>

        <View style={styles.appearanceText}>
          <Text style={styles.menuText}>Dark Mode</Text>

          <Text style={styles.appearanceSubtitle}>
            {isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
          </Text>
        </View>

        <Switch
          value={isDarkMode}
          onValueChange={toggleTheme}
          trackColor={{
            false: '#CBD5E1',
            true: colors.primary,
          }}
          thumbColor="#FFFFFF"
        />
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <MaterialCommunityIcons
          name="logout"
          size={22}
          color="#EF4444"
        />

        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>
        StudentHub Version 1.0.0
      </Text>

    </ScrollView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
    },

    header: {
      marginTop: 20,
      marginBottom: 25,
    },

    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.onBackground,
    },

    subtitle: {
      fontSize: 14,
      color: colors.onSurfaceVariant,
      marginTop: 5,
    },

    profileCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 25,
      alignItems: 'center',
      elevation: 2,
      marginBottom: 30,
    },

    profileIcon: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: '#6366F1',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 15,
    },

    name: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.onSurface,
    },

    email: {
      fontSize: 14,
      color: colors.onSurfaceVariant,
      marginTop: 5,
    },

    role: {
      marginTop: 12,
      backgroundColor: colors.secondaryContainer,
      color: colors.onSecondaryContainer,
      paddingHorizontal: 15,
      paddingVertical: 6,
      borderRadius: 20,
      fontSize: 12,
      fontWeight: '600',
    },

    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.onBackground,
      marginBottom: 15,
    },

    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      padding: 15,
      borderRadius: 14,
      marginBottom: 12,
    },

    menuIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.secondaryContainer,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
    },

    menuText: {
      flex: 1,
      fontSize: 15,
      fontWeight: '600',
      color: colors.onSurface,
    },

    appearanceText: {
      flex: 1,
    },

    appearanceSubtitle: {
      fontSize: 12,
      color: colors.onSurfaceVariant,
      marginTop: 3,
    },

    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: 14,
      marginTop: 20,
    },

    logoutText: {
      color: '#EF4444',
      fontSize: 16,
      fontWeight: 'bold',
      marginLeft: 10,
    },

    version: {
      textAlign: 'center',
      color: colors.onSurfaceVariant,
      fontSize: 12,
      marginTop: 25,
      marginBottom: 30,
    },

  });