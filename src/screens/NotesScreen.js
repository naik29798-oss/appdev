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

export default function NotesScreen() {
  const { theme } = useAppTheme();
  const colors = theme.colors;
  const styles = createStyles(colors);


  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  // Fetch notes from Firebase
  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const user = auth.currentUser;

      if (!user) return;

      const q = query(
        collection(db, 'notes'),
        where('userId', '==', user.uid)
      );

      const snapshot = await getDocs(q);

      const noteList = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      setNotes(noteList);

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not load notes.');
    } finally {
      setLoading(false);
    }
  };

  // Save new note
  const saveNote = async () => {

    if (!title.trim() || !subject.trim() || !description.trim()) {
      Alert.alert('Missing Details', 'Please fill in all fields.');
      return;
    }

    try {
      const user = auth.currentUser;

      if (!user) {
        Alert.alert('Error', 'Please login first.');
        return;
      }

      await addDoc(collection(db, 'notes'), {
        title: title.trim(),
        subject: subject.trim(),
        description: description.trim(),
        userId: user.uid,
        createdAt: new Date().toISOString(),
      });

      setTitle('');
      setSubject('');
      setDescription('');

      await fetchNotes();

      Alert.alert('Success', 'Note saved successfully!');

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not save note.');
    }
  };

  // Delete note
  const deleteNote = (id) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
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
              await deleteDoc(doc(db, 'notes', id));

              await fetchNotes();

              Alert.alert('Success', 'Note deleted successfully!');

            } catch (error) {
              console.log(error);
              Alert.alert('Error', 'Could not delete note.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.title}>My Notes</Text>
        <Text style={styles.subtitle}>
          Organise your study materials
        </Text>
      </View>

      {/* Add Note Form */}
      <View style={styles.form}>

        <Text style={styles.formTitle}>Create New Note</Text>

        <TextInput
          style={styles.input}
          placeholder="Note Title"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={styles.input}
          placeholder="Subject Name"
          value={subject}
          onChangeText={setSubject}
        />

        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Write your note here..."
          value={description}
          onChangeText={setDescription}
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={saveNote}
        >
          <MaterialCommunityIcons
            name="content-save"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.addButtonText}>
            Save Note
          </Text>
        </TouchableOpacity>

      </View>

      <Text style={styles.sectionTitle}>My Saved Notes</Text>

      {loading && (
        <ActivityIndicator
          size="large"
          color="#6366F1"
          style={{ marginTop: 20 }}
        />
      )}

      {/* Notes List */}
      {!loading && notes.map((note) => (

        <View key={note.id} style={styles.noteCard}>

          <View style={styles.noteHeader}>

            <View style={styles.iconBox}>
              <MaterialCommunityIcons
                name="book-open-page-variant"
                size={28}
                color="#6366F1"
              />
            </View>

            <TouchableOpacity
              onPress={() => deleteNote(note.id)}
            >
              <MaterialCommunityIcons
                name="delete-outline"
                size={24}
                color="#EF4444"
              />
            </TouchableOpacity>

          </View>

          <Text style={styles.noteTitle}>
            {note.title}
          </Text>

          <Text style={styles.subject}>
            {note.subject}
          </Text>

          <Text style={styles.description}>
            {note.description}
          </Text>

        </View>

      ))}

      {!loading && notes.length === 0 && (
        <Text style={styles.emptyText}>
          No notes yet. Create your first note!
        </Text>
      )}

    </ScrollView>
  );
}

const createStyles = (colors) => StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: 'colors.background',
    padding: 20,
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
    color: 'colors.onSurfaceVariant',
    fontSize: 14,
    marginTop: 7,
  },

  form: {
    backgroundColor: 'colors.surface',
    padding: 18,
    borderRadius: 16,
    marginBottom: 25,
    elevation: 3,
  },

  formTitle: {
    fontSize: 18,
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
    marginBottom: 12,
    fontSize: 14,
    color: 'colors.onSurface',
  },

  descriptionInput: {
    minHeight: 110,
  },

  addButton: {
    backgroundColor: 'colors.primary',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  addButtonText: {
    color: 'colors.surface',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'colors.onSurface',
    marginBottom: 15,
  },

  noteCard: {
    backgroundColor: 'colors.surface',
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
    elevation: 3,
  },

  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'colors.secondaryContainer',
    justifyContent: 'center',
    alignItems: 'center',
  },

  noteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'colors.onSurface',
  },

  subject: {
    color: 'colors.primary',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 5,
  },

  description: {
    color: 'colors.onSurfaceVariant',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },

  emptyText: {
    textAlign: 'center',
    color: 'colors.onSurfaceVariant',
    fontSize: 14,
    marginTop: 25,
    marginBottom: 25,
  },

});