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
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import { useAppTheme } from '../context/ThemeContext';

export default function AssignmentsScreen() {

  const { theme } = useAppTheme();
  const colors = theme.colors;
  const styles = createStyles(colors);

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    fetchAssignments();
  }, []);

  // Fetch assignments
  const fetchAssignments = async () => {
    try {
      const user = auth.currentUser;

      if (!user) return;

      const q = query(
        collection(db, 'assignments'),
        where('userId', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const assignmentList = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      setAssignments(assignmentList);

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not load assignments.');
    } finally {
      setLoading(false);
    }
  };

  // Save assignment
  const saveAssignment = async () => {

    if (!title.trim() || !subject.trim() || !deadline.trim()) {
      Alert.alert('Missing Details', 'Please fill in all fields.');
      return;
    }

    try {
      const user = auth.currentUser;

      if (!user) {
        Alert.alert('Error', 'Please login first.');
        return;
      }

      await addDoc(collection(db, 'assignments'), {
        title: title.trim(),
        subject: subject.trim(),
        deadline: deadline.trim(),
        status: 'Pending',
        userId: user.uid,
        createdAt: new Date().toISOString(),
      });

      setTitle('');
      setSubject('');
      setDeadline('');

      await fetchAssignments();

      Alert.alert('Success', 'Assignment added successfully!');

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not save assignment.');
    }
  };

  // Delete assignment
  const deleteAssignment = (id) => {
    Alert.alert(
      'Delete Assignment',
      'Are you sure you want to delete this assignment?',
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
              await deleteDoc(doc(db, 'assignments', id));

              await fetchAssignments();

              Alert.alert('Success', 'Assignment deleted successfully!');

            } catch (error) {
              console.log(error);
              Alert.alert('Error', 'Could not delete assignment.');
            }
          },
        },
      ]
    );
  };

  // Change assignment status
  const toggleAssignmentStatus = async (item) => {
    try {
      const newStatus =
        item.status === 'Completed' ? 'Pending' : 'Completed';

      await updateDoc(doc(db, 'assignments', item.id), {
        status: newStatus,
      });

      await fetchAssignments();

      Alert.alert(
        'Success',
        `Assignment marked as ${newStatus}!`
      );

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not update assignment status.');
    }
  };

  return (
    <ScrollView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Assignments</Text>

        <Text style={styles.subtitle}>
          Keep track of your college work
        </Text>
      </View>

      {/* Add Assignment Form */}
      <View style={styles.form}>

        <Text style={styles.formTitle}>
          Add New Assignment
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Assignment Title"
          placeholderTextColor={colors.onSurfaceVariant}
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={styles.input}
          placeholder="Subject Name"
          placeholderTextColor={colors.onSurfaceVariant}
          value={subject}
          onChangeText={setSubject}
        />

        <TextInput
          style={styles.input}
          placeholder="Deadline (e.g. 28 November 2026)"
          placeholderTextColor={colors.onSurfaceVariant}
          value={deadline}
          onChangeText={setDeadline}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={saveAssignment}
        >
          <MaterialCommunityIcons
            name="plus"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.addButtonText}>
            Save Assignment
          </Text>
        </TouchableOpacity>

      </View>

      {/* Summary */}
      <View style={styles.summary}>

        <View>
          <Text style={styles.summaryNumber}>
            {String(assignments.length).padStart(2, '0')}
          </Text>

          <Text style={styles.summaryLabel}>
            Total Tasks
          </Text>
        </View>

        <View>
          <Text style={styles.summaryNumber}>
            {String(
              assignments.filter(item => item.status === 'Pending').length
            ).padStart(2, '0')}
          </Text>

          <Text style={styles.summaryLabel}>
            Pending
          </Text>
        </View>

        <View>
          <Text style={styles.summaryNumber}>
            {String(
              assignments.filter(item => item.status === 'Completed').length
            ).padStart(2, '0')}
          </Text>

          <Text style={styles.summaryLabel}>
            Completed
          </Text>
        </View>

      </View>

      {/* All Assignments */}
      <Text style={styles.sectionTitle}>
        All Assignments
      </Text>

      {loading && (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 20 }}
        />
      )}

      {/* Assignment Cards */}
      {!loading && assignments.map((item) => (

        <View key={item.id} style={styles.assignmentCard}>

          <View style={styles.cardTop}>

            <View style={styles.iconBox}>
              <MaterialCommunityIcons
                name="book-open-page-variant"
                size={25}
                color={colors.primary}
              />
            </View>

            <Text
              style={[
                styles.status,
                item.status === 'Completed'
                  ? styles.completed
                  : styles.pending,
              ]}
            >
              {item.status}
            </Text>

          </View>

          <Text style={styles.assignmentTitle}>
            {item.title}
          </Text>

          <Text style={styles.subject}>
            {item.subject}
          </Text>

          <View style={styles.deadline}>
            <MaterialCommunityIcons
              name="calendar-clock"
              size={18}
              color={colors.onSurfaceVariant}
            />

            <Text style={styles.deadlineText}>
              Due: {item.deadline}
            </Text>
          </View>

          {/* Mark Completed Button */}
          <TouchableOpacity
            style={[
              styles.completeButton,
              item.status === 'Completed' && styles.pendingButton,
            ]}
            onPress={() => toggleAssignmentStatus(item)}
          >
            <MaterialCommunityIcons
              name={
                item.status === 'Completed'
                  ? 'undo'
                  : 'check-circle-outline'
              }
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.completeButtonText}>
              {item.status === 'Completed'
                ? 'Mark as Pending'
                : 'Mark as Completed'}
            </Text>
          </TouchableOpacity>

          {/* Delete Button */}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteAssignment(item.id)}
          >
            <MaterialCommunityIcons
              name="delete-outline"
              size={20}
              color="#EF4444"
            />

            <Text style={styles.deleteButtonText}>
              Delete Assignment
            </Text>
          </TouchableOpacity>

        </View>

      ))}

      {!loading && assignments.length === 0 && (
        <Text style={styles.emptyText}>
          No assignments yet. Add your first assignment!
        </Text>
      )}

    </ScrollView>
  );
}

const createStyles = (colors) => StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },

  header: {
    marginTop: 35,
    marginBottom: 25,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: colors.onBackground,
  },

  subtitle: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
    marginTop: 7,
  },

  form: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 3,
  },

  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.onSurface,
    marginBottom: 15,
  },

  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 10,
    padding: 13,
    marginBottom: 12,
    fontSize: 14,
    color: colors.onSurface,
  },

  addButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
  },

  summaryNumber: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  summaryLabel: {
    color: '#E0E7FF',
    fontSize: 12,
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.onBackground,
    marginBottom: 15,
  },

  assignmentCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
    elevation: 3,
  },

  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  iconBox: {
    width: 45,
    height: 45,
    backgroundColor: colors.secondaryContainer,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  status: {
    fontSize: 12,
    fontWeight: 'bold',
    padding: 7,
    borderRadius: 10,
    overflow: 'hidden',
  },

  pending: {
    color: '#D97706',
    backgroundColor: '#FEF3C7',
  },

  completed: {
    color: '#15803D',
    backgroundColor: '#DCFCE7',
  },

  assignmentTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.onSurface,
  },

  subject: {
    color: colors.onSurfaceVariant,
    marginTop: 5,
    fontSize: 13,
  },

  deadline: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },

  deadlineText: {
    color: colors.onSurfaceVariant,
    marginLeft: 7,
    fontSize: 13,
  },

  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    padding: 12,
    borderRadius: 10,
    marginTop: 18,
  },

  pendingButton: {
    backgroundColor: '#D97706',
  },

  completeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.errorContainer,
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },

  deleteButtonText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  emptyText: {
    textAlign: 'center',
    color: colors.onSurfaceVariant,
    fontSize: 14,
    marginTop: 25,
    marginBottom: 25,
  },

});