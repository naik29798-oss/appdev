import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import { useAppTheme } from '../context/ThemeContext';

const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const fullDays = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
};

export default function TimetableScreen() {
  const { theme } = useAppTheme();
  const colors = theme.colors;
  const styles = createStyles(colors);

  const [selectedDay, setSelectedDay] = useState('MON');

  const [classes, setClasses] = useState([]);

  const [subject, setSubject] = useState('');
  const [time, setTime] = useState('');
  const [room, setRoom] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const user = auth.currentUser;

  // Fetch timetable from Firebase
  const fetchClasses = async () => {
    try {
      const q = query(
        collection(db, 'timetable'),
        where('userId', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const classList = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      setClasses(classList);
    } catch (error) {
      Alert.alert('Error', 'Could not load your timetable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // Add a new class
  const addClass = async () => {
    if (!subject.trim() || !time.trim() || !room.trim()) {
      Alert.alert('Missing Details', 'Please fill in all fields.');
      return;
    }

    try {
      await addDoc(collection(db, 'timetable'), {
        subject: subject.trim(),
        time: time.trim(),
        room: room.trim(),
        day: selectedDay,
        userId: user.uid,
        createdAt: new Date(),
      });

      setSubject('');
      setTime('');
      setRoom('');
      setShowForm(false);

      fetchClasses();

      Alert.alert('Success', 'Class added to your timetable.');
    } catch (error) {
      Alert.alert('Error', 'Could not add the class.');
    }
  };

  // Delete a class
  const deleteClass = (id) => {
    Alert.alert(
      'Delete Class',
      'Are you sure you want to delete this class?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'timetable', id));
              fetchClasses();
            } catch (error) {
              Alert.alert('Error', 'Could not delete the class.');
            }
          },
        },
      ]
    );
  };

  // Show classes for selected day
  const todayClasses = classes.filter(
    (item) => item.day === selectedDay
  );

  // Choose icon based on subject
  const getIcon = (subject) => {
    const name = subject.toLowerCase();

    if (name.includes('math')) return 'calculator';
    if (name.includes('program')) return 'laptop';
    if (name.includes('physics')) return 'atom';
    if (name.includes('elect')) return 'lightning-bolt';
    if (name.includes('database')) return 'database';

    return 'book-open-variant';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Timetable</Text>
        <Text style={styles.subtitle}>
          Manage your weekly class schedule
        </Text>
      </View>

      {/* Day Selection */}
      <View style={styles.dayContainer}>
        {days.map((day) => (
          <TouchableOpacity
            key={day}
            style={[
              styles.dayBox,
              selectedDay === day && styles.activeDay,
            ]}
            onPress={() => setSelectedDay(day)}
          >
            <Text
              style={[
                styles.dayText,
                selectedDay === day && styles.activeDayText,
              ]}
            >
              {day}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Selected Day Card */}
      <View style={styles.dateCard}>
        <MaterialCommunityIcons
          name="calendar-month"
          size={27}
          color="#6366F1"
        />

        <View style={{ marginLeft: 12 }}>
          <Text style={styles.dateTitle}>
            {fullDays[selectedDay]}
          </Text>

          <Text style={styles.dateSubtitle}>
            Your classes for this day
          </Text>
        </View>
      </View>

      {/* Add Class Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowForm(!showForm)}
      >
        <MaterialCommunityIcons
          name={showForm ? 'close' : 'plus'}
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.addButtonText}>
          {showForm ? 'Close Form' : 'Add New Class'}
        </Text>
      </TouchableOpacity>

      {/* Add Class Form */}
      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>New Class</Text>

          <Text style={styles.inputLabel}>Subject Name</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Mathematics"
            placeholderTextColor="#94A3B8"
            value={subject}
            onChangeText={setSubject}
          />

          <Text style={styles.inputLabel}>Time</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. 09:00 AM - 10:00 AM"
            placeholderTextColor="#94A3B8"
            value={time}
            onChangeText={setTime}
          />

          <Text style={styles.inputLabel}>Room / Location</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Room 101"
            placeholderTextColor="#94A3B8"
            value={room}
            onChangeText={setRoom}
          />

          <Text style={styles.selectedDayLabel}>
            Selected Day: {fullDays[selectedDay]}
          </Text>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={addClass}
          >
            <Text style={styles.saveButtonText}>
              Save Class
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Classes Heading */}
      <Text style={styles.sectionTitle}>
        {fullDays[selectedDay]}'s Classes
      </Text>

      {/* Loading */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#6366F1"
          style={{ marginTop: 30 }}
        />
      ) : todayClasses.length === 0 ? (
        <View style={styles.emptyCard}>
          <MaterialCommunityIcons
            name="calendar-blank"
            size={45}
            color="#94A3B8"
          />

          <Text style={styles.emptyTitle}>
            No Classes Yet
          </Text>

          <Text style={styles.emptyText}>
            Add a class to your {fullDays[selectedDay]} timetable.
          </Text>
        </View>
      ) : (
        todayClasses.map((item) => (
          <View key={item.id} style={styles.classCard}>
            <View style={styles.classTop}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons
                  name={getIcon(item.subject)}
                  size={23}
                  color="#6366F1"
                />
              </View>

              <TouchableOpacity
                onPress={() => deleteClass(item.id)}
              >
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={22}
                  color="#EF4444"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.subject}>
              {item.subject}
            </Text>

            <View style={styles.detailRow}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={17}
                color="#64748B"
              />

              <Text style={styles.detailText}>
                {item.time}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={17}
                color="#64748B"
              />

              <Text style={styles.detailText}>
                {item.room}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'colors.background',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    marginTop: 35,
    marginBottom: 25,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'colors.onSurface',
  },

  subtitle: {
    fontSize: 14,
    color: 'colors.onSurfaceVariant',
    marginTop: 7,
  },

  dayContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  dayBox: {
    width: '15%',
    height: 45,
    backgroundColor: 'colors.surface',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeDay: {
    backgroundColor: 'colors.primary',
  },

  dayText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: 'colors.onSurfaceVariant',
  },

  activeDayText: {
    color: 'colors.surface',
  },

  dateCard: {
    backgroundColor: 'colors.secondaryContainer',
    padding: 18,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  dateTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: 'colors.onSurface',
  },

  dateSubtitle: {
    fontSize: 13,
    color: 'colors.onSurfaceVariant',
    marginTop: 4,
  },

  addButton: {
    backgroundColor: 'colors.primary',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },

  addButtonText: {
    color: 'colors.surface',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  formCard: {
    backgroundColor: 'colors.surface',
    padding: 18,
    borderRadius: 15,
    marginBottom: 25,
    elevation: 2,
  },

  formTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    marginBottom: 18,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    marginBottom: 7,
  },

  input: {
    backgroundColor: 'colors.background',
    borderWidth: 1,
    borderColor: 'colors.outlineVariant',
    borderRadius: 10,
    padding: 13,
    fontSize: 14,
    color: 'colors.onSurface',
    marginBottom: 15,
  },

  selectedDayLabel: {
    color: 'colors.primary',
    fontWeight: 'bold',
    marginBottom: 15,
  },

  saveButton: {
    backgroundColor: 'colors.onSurface',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },

  saveButtonText: {
    color: 'colors.surface',
    fontWeight: 'bold',
    fontSize: 15,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    marginBottom: 15,
  },

  classCard: {
    backgroundColor: 'colors.surface',
    borderRadius: 15,
    padding: 17,
    marginBottom: 14,
    elevation: 2,
  },

  classTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  iconBox: {
    width: 42,
    height: 42,
    backgroundColor: 'colors.secondaryContainer',
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },

  subject: {
    fontSize: 17,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    marginBottom: 12,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },

  detailText: {
    fontSize: 13,
    color: 'colors.onSurfaceVariant',
    marginLeft: 7,
  },

  emptyCard: {
    backgroundColor: 'colors.surface',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 5,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    marginTop: 12,
  },

  emptyText: {
    fontSize: 13,
    color: 'colors.onSurfaceVariant',
    textAlign: 'center',
    marginTop: 6,
  },
});