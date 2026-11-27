import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  Card,
  Button,
  ActivityIndicator,
} from 'react-native-paper';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
} from 'firebase/firestore';

import { useFocusEffect } from '@react-navigation/native';

import { auth, db } from '../services/firebaseConfig';
import { useAppTheme } from '../context/ThemeContext';

export default function DashboardScreen({ navigation }) {

  const { theme } = useAppTheme();
  const colors = theme.colors;
  const styles = createStyles(colors);

  const [quote, setQuote] = useState('');
  const [author, setAuthor] = useState('');
  const [loading, setLoading] = useState(true);

  const [studentName, setStudentName] = useState('Student');

  // Firebase statistics
  const [assignmentCount, setAssignmentCount] = useState(0);
  const [classCount, setClassCount] = useState(0);
  const [attendancePercentage, setAttendancePercentage] = useState(0);

  // Fetch student name
  useEffect(() => {

    const fetchStudentName = async () => {
      try {
        const user = auth.currentUser;

        if (user) {
          const userDoc = await getDoc(
            doc(db, 'users', user.uid)
          );

          if (userDoc.exists()) {
            setStudentName(userDoc.data().name);
          }
        }

      } catch (error) {
        console.log('Error fetching student name:', error);
      }
    };

    fetchStudentName();

  }, []);

  // Fetch Dashboard statistics
  const fetchDashboardStats = async () => {

    try {
      const user = auth.currentUser;

      if (!user) return;

      // Fetch assignments
      const assignmentsQuery = query(
        collection(db, 'assignments'),
        where('userId', '==', user.uid)
      );

      const assignmentsSnapshot = await getDocs(
        assignmentsQuery
      );

      setAssignmentCount(assignmentsSnapshot.size);

      // Fetch timetable classes
      const timetableQuery = query(
        collection(db, 'timetable'),
        where('userId', '==', user.uid)
      );

      const timetableSnapshot = await getDocs(
        timetableQuery
      );

      setClassCount(timetableSnapshot.size);

      // Fetch attendance records
      const attendanceQuery = query(
        collection(db, 'attendance'),
        where('userId', '==', user.uid)
      );

      const attendanceSnapshot = await getDocs(
        attendanceQuery
      );

      let totalPresent = 0;
      let totalAbsent = 0;

      attendanceSnapshot.forEach((document) => {

        const data = document.data();

        totalPresent += data.present || 0;
        totalAbsent += data.absent || 0;

      });

      const totalClasses = totalPresent + totalAbsent;

      if (totalClasses > 0) {
        const percentage = Math.round(
          (totalPresent / totalClasses) * 100
        );

        setAttendancePercentage(percentage);

      } else {
        setAttendancePercentage(0);
      }

    } catch (error) {
      console.log('Dashboard Statistics Error:', error);
    }
  };

  // Refresh statistics whenever Dashboard opens
  useFocusEffect(
    useCallback(() => {
      fetchDashboardStats();
    }, [])
  );

  // Fetch motivational quote from external API
  const fetchQuote = async () => {

    try {
      setLoading(true);

      const response = await fetch(
        'https://dummyjson.com/quotes/random'
      );

      const data = await response.json();

      setQuote(data.quote);
      setAuthor(data.author);

    } catch (error) {

      console.log('Quote API Error:', error);

      setQuote(
        'Success is the sum of small efforts repeated daily.'
      );

      setAuthor('Robert Collier');

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  // Quick Access Navigation
  const openScreen = (screenName) => {
    navigation.navigate(screenName);
  };

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      {/* Header */}
      <View style={styles.header}>

        <View>
          <Text style={styles.greeting}>
            Hello, {studentName} 👋
          </Text>

          <Text style={styles.subtitle}>
            Welcome to StudentHub
          </Text>
        </View>

        <MaterialCommunityIcons
          name="account-circle"
          size={48}
          color={colors.primary}
        />

      </View>

      {/* Daily Motivation */}
      <Card style={styles.quoteCard}>
        <Card.Content>

          <View style={styles.quoteHeader}>

            <MaterialCommunityIcons
              name="lightbulb-on"
              size={25}
              color="#FFFFFF"
            />

            <Text style={styles.quoteTitle}>
              Daily Motivation
            </Text>

          </View>

          {loading ? (

            <ActivityIndicator
              color="#FFFFFF"
              style={styles.loader}
            />

          ) : (

            <>
              <Text style={styles.quote}>
                "{quote}"
              </Text>

              <Text style={styles.author}>
                — {author}
              </Text>
            </>

          )}

          <Button
            mode="text"
            textColor="#FFFFFF"
            icon="refresh"
            onPress={fetchQuote}
            style={styles.quoteButton}
          >
            New Quote
          </Button>

        </Card.Content>
      </Card>

      {/* Overview */}
      <Text style={styles.sectionTitle}>
        Your Overview
      </Text>

      <View style={styles.cardContainer}>

        {/* Assignments */}
        <Card style={styles.overviewCard}>
          <Card.Content>

            <MaterialCommunityIcons
              name="book-open-page-variant"
              size={30}
              color={colors.primary}
            />

            <Text style={styles.cardNumber}>
              {assignmentCount}
            </Text>

            <Text style={styles.cardLabel}>
              Assignments
            </Text>

          </Card.Content>
        </Card>

        {/* Timetable */}
        <Card style={styles.overviewCard}>
          <Card.Content>

            <MaterialCommunityIcons
              name="calendar-clock"
              size={30}
              color="#16A34A"
            />

            <Text style={styles.cardNumber}>
              {classCount}
            </Text>

            <Text style={styles.cardLabel}>
              Scheduled Classes
            </Text>

          </Card.Content>
        </Card>

      </View>

      {/* Attendance */}
      <Card style={styles.attendanceCard}>
        <Card.Content style={styles.attendanceContent}>

          <MaterialCommunityIcons
            name="chart-donut"
            size={40}
            color="#F59E0B"
          />

          <View>

            <Text style={styles.attendanceTitle}>
              Attendance
            </Text>

            <Text style={styles.attendanceNumber}>
              {attendancePercentage}%
            </Text>

          </View>

        </Card.Content>
      </Card>

      {/* Quick Access */}
      <Text style={styles.sectionTitle}>
        Quick Access
      </Text>

      <View style={styles.quickContainer}>

        <Card style={styles.quickCard}>
          <Card.Content>

            <MaterialCommunityIcons
              name="notebook"
              size={30}
              color={colors.primary}
            />

            <Button
              mode="text"
              textColor={colors.onSurface}
              onPress={() => openScreen('Notes')}
              compact
            >
              My Notes
            </Button>

          </Card.Content>
        </Card>

        <Card style={styles.quickCard}>
          <Card.Content>

            <MaterialCommunityIcons
              name="calendar"
              size={30}
              color="#16A34A"
            />

            <Button
              mode="text"
              textColor={colors.onSurface}
              onPress={() => openScreen('Timetable')}
              compact
            >
              Timetable
            </Button>

          </Card.Content>
        </Card>

        <Card style={styles.quickCard}>
          <Card.Content>

            <MaterialCommunityIcons
              name="clipboard-check"
              size={30}
              color="#F59E0B"
            />

            <Button
              mode="text"
              textColor={colors.onSurface}
              onPress={() => openScreen('Attendance')}
              compact
            >
              Attendance
            </Button>

          </Card.Content>
        </Card>

        <Card style={styles.quickCard}>
          <Card.Content>

            <MaterialCommunityIcons
              name="account"
              size={30}
              color="#EC4899"
            />

            <Button
              mode="text"
              textColor={colors.onSurface}
              onPress={() => openScreen('Profile')}
              compact
            >
              Profile
            </Button>

          </Card.Content>
        </Card>

      </View>

    </ScrollView>

  );
}

const createStyles = (colors) => StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 35,
    marginBottom: 25,
  },

  greeting: {
    fontSize: 25,
    fontWeight: 'bold',
    color: colors.onBackground,
  },

  subtitle: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    marginTop: 5,
  },

  quoteCard: {
    backgroundColor: '#4F46E5',
    borderRadius: 18,
    marginBottom: 25,
  },

  quoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },

  quoteTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  quote: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 25,
  },

  author: {
    color: '#E0E7FF',
    fontSize: 13,
    marginTop: 12,
    textAlign: 'right',
  },

  loader: {
    marginVertical: 20,
  },

  quoteButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.onBackground,
    marginBottom: 15,
  },

  cardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  overviewCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 16,
  },

  cardNumber: {
    fontSize: 27,
    fontWeight: 'bold',
    color: colors.onSurface,
    marginTop: 12,
  },

  cardLabel: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 5,
  },

  attendanceCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: 25,
  },

  attendanceContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },

  attendanceTitle: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
  },

  attendanceNumber: {
    color: colors.onSurface,
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 3,
  },

  quickContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  quickCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 15,
    marginBottom: 12,
  },

});