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
  updateDoc,
  increment,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import { useAppTheme } from '../context/ThemeContext';

export default function AttendanceScreen() {
  const { theme } = useAppTheme();
  const colors = theme.colors;
  const styles = createStyles(colors);

  const [subjects, setSubjects] = useState([]);

  const [subjectName, setSubjectName] = useState('');

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);

  const user = auth.currentUser;

  // Fetch subjects from Firebase
  const fetchSubjects = async () => {
    try {
      const q = query(
        collection(db, 'attendance'),
        where('userId', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const subjectList = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      setSubjects(subjectList);
    } catch (error) {
      Alert.alert('Error', 'Could not load attendance.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Add a new subject
  const addSubject = async () => {
    if (!subjectName.trim()) {
      Alert.alert('Missing Details', 'Please enter a subject name.');
      return;
    }

    const alreadyExists = subjects.some(
      (item) =>
        item.name.toLowerCase() === subjectName.trim().toLowerCase()
    );

    if (alreadyExists) {
      Alert.alert('Already Exists', 'This subject has already been added.');
      return;
    }

    try {
      await addDoc(collection(db, 'attendance'), {
        name: subjectName.trim(),
        present: 0,
        absent: 0,
        total: 0,
        userId: user.uid,
        createdAt: new Date(),
      });

      setSubjectName('');
      setShowForm(false);

      fetchSubjects();

      Alert.alert('Success', 'Subject added successfully.');
    } catch (error) {
      Alert.alert('Error', 'Could not add the subject.');
    }
  };

  // Mark attendance
  const markAttendance = async (id, status) => {
    try {
      const subjectRef = doc(db, 'attendance', id);

      if (status === 'Present') {
        await updateDoc(subjectRef, {
          present: increment(1),
          total: increment(1),
        });
      } else {
        await updateDoc(subjectRef, {
          absent: increment(1),
          total: increment(1),
        });
      }

      fetchSubjects();
    } catch (error) {
      Alert.alert('Error', 'Could not update attendance.');
    }
  };

  // Delete subject
  const deleteSubject = (id, name) => {
    Alert.alert(
      'Delete Subject',
      `Are you sure you want to delete ${name} and its attendance records?`,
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
              await deleteDoc(doc(db, 'attendance', id));
              fetchSubjects();
            } catch (error) {
              Alert.alert('Error', 'Could not delete the subject.');
            }
          },
        },
      ]
    );
  };

  // Calculate overall statistics
  const totalPresent = subjects.reduce(
    (sum, item) => sum + (item.present || 0),
    0
  );

  const totalAbsent = subjects.reduce(
    (sum, item) => sum + (item.absent || 0),
    0
  );

  const totalClasses = totalPresent + totalAbsent;

  const overallPercentage =
    totalClasses === 0
      ? 0
      : Math.round((totalPresent / totalClasses) * 100);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Attendance</Text>

        <Text style={styles.subtitle}>
          Track your academic attendance
        </Text>
      </View>

      {/* Overall Attendance */}
      <View style={styles.overallCard}>
        <MaterialCommunityIcons
          name="chart-donut"
          size={50}
          color="#FFFFFF"
        />

        <Text style={styles.overallPercentage}>
          {overallPercentage}%
        </Text>

        <Text style={styles.overallLabel}>
          Overall Attendance
        </Text>

        <Text style={styles.overallMessage}>
          {totalClasses === 0
            ? 'Start marking your attendance!'
            : overallPercentage >= 75
            ? 'Keep up the good work!'
            : 'Try to attend more classes!'}
        </Text>
      </View>

      {/* Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <MaterialCommunityIcons
            name="check-circle"
            size={28}
            color="#16A34A"
          />

          <Text style={styles.summaryNumber}>
            {totalPresent}
          </Text>

          <Text style={styles.summaryLabel}>
            Present
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <MaterialCommunityIcons
            name="close-circle"
            size={28}
            color="#EF4444"
          />

          <Text style={styles.summaryNumber}>
            {totalAbsent}
          </Text>

          <Text style={styles.summaryLabel}>
            Absent
          </Text>
        </View>
      </View>

      {/* Add Subject Button */}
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
          {showForm ? 'Close Form' : 'Add New Subject'}
        </Text>
      </TouchableOpacity>

      {/* Add Subject Form */}
      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            Add Subject
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter subject name"
            placeholderTextColor="#94A3B8"
            value={subjectName}
            onChangeText={setSubjectName}
          />

          <TouchableOpacity
            style={styles.saveButton}
            onPress={addSubject}
          >
            <Text style={styles.saveButtonText}>
              Save Subject
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Subject List */}
      <Text style={styles.sectionTitle}>
        Subject-wise Attendance
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#6366F1"
          style={{ marginTop: 30 }}
        />
      ) : subjects.length === 0 ? (
        <View style={styles.emptyCard}>
          <MaterialCommunityIcons
            name="book-open-variant"
            size={45}
            color="#94A3B8"
          />

          <Text style={styles.emptyTitle}>
            No Subjects Yet
          </Text>

          <Text style={styles.emptyText}>
            Add a subject to start tracking your attendance.
          </Text>
        </View>
      ) : (
        subjects.map((subject) => {
          const percentage =
            subject.total === 0
              ? 0
              : Math.round((subject.present / subject.total) * 100);

          return (
            <View key={subject.id} style={styles.subjectCard}>
              {/* Subject Header */}
              <View style={styles.subjectHeader}>
                <Text style={styles.subjectName}>
                  {subject.name}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    deleteSubject(subject.id, subject.name)
                  }
                >
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={22}
                    color="#EF4444"
                  />
                </TouchableOpacity>
              </View>

              {/* Percentage */}
              <View style={styles.percentageRow}>
                <Text style={styles.percentage}>
                  {percentage}%
                </Text>

                <Text style={styles.subjectDetails}>
                  {subject.present} / {subject.total} classes attended
                </Text>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${percentage}%`,
                      backgroundColor:
                        percentage >= 75 ? '#16A34A' : '#EF4444',
                    },
                  ]}
                />
              </View>

              {/* Present and Absent Buttons */}
              <View style={styles.actionContainer}>
                <TouchableOpacity
                  style={styles.presentButton}
                  onPress={() =>
                    markAttendance(subject.id, 'Present')
                  }
                >
                  <MaterialCommunityIcons
                    name="check"
                    size={18}
                    color="#FFFFFF"
                  />

                  <Text style={styles.actionButtonText}>
                    Present
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.absentButton}
                  onPress={() =>
                    markAttendance(subject.id, 'Absent')
                  }
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={18}
                    color="#FFFFFF"
                  />

                  <Text style={styles.actionButtonText}>
                    Absent
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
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

  overallCard: {
    backgroundColor: 'colors.primary',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    marginBottom: 20,
  },

  overallPercentage: {
    fontSize: 42,
    fontWeight: 'bold',
    color: 'colors.surface',
    marginTop: 10,
  },

  overallLabel: {
    fontSize: 16,
    color: 'colors.surface',
    fontWeight: '600',
    marginTop: 5,
  },

  overallMessage: {
    fontSize: 13,
    color: '#E0E7FF',
    marginTop: 10,
  },

  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  summaryCard: {
    width: '48%',
    backgroundColor: 'colors.surface',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 2,
  },

  summaryNumber: {
    fontSize: 25,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    marginTop: 8,
  },

  summaryLabel: {
    fontSize: 13,
    color: 'colors.onSurfaceVariant',
    marginTop: 5,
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
    marginBottom: 15,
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

  subjectCard: {
    backgroundColor: 'colors.surface',
    padding: 18,
    borderRadius: 15,
    marginBottom: 14,
    elevation: 2,
  },

  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  subjectName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    flex: 1,
  },

  percentageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  percentage: {
    fontSize: 17,
    fontWeight: 'bold',
    color: 'colors.primary',
  },

  subjectDetails: {
    fontSize: 11,
    color: 'colors.onSurfaceVariant',
  },

  progressBackground: {
    height: 9,
    backgroundColor: 'colors.outlineVariant',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressBar: {
    height: 9,
    borderRadius: 10,
  },

  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },

  presentButton: {
    width: '48%',
    backgroundColor: '#16A34A',
    padding: 11,
    borderRadius: 9,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  absentButton: {
    width: '48%',
    backgroundColor: '#EF4444',
    padding: 11,
    borderRadius: 9,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionButtonText: {
    color: 'colors.surface',
    fontWeight: 'bold',
    fontSize: 13,
    marginLeft: 5,
  },

  emptyCard: {
    backgroundColor: 'colors.surface',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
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