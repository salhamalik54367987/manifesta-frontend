// File: Manifesta/src/app/(tabs)/notes.tsx

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../../api';
import { colors } from '../../colors';

type Prompt = {
  title: string;
  description: string;
  color: string;
};

type Note = {
  _id: string;
  title: string;
  description: string;
  content: string;
  createdAt: string;
};

const PROMPTS: Prompt[] = [
  {
    title: 'Letter to Future Self',
    description: 'Write a letter to the person you are becoming.',
    color: colors.pink,
  },
  {
    title: 'Gratitude Reflection',
    description: 'What are you thankful for today, and why?',
    color: colors.lavender,
  },
  {
    title: 'Why I Deserve This',
    description: 'Write the reasons you deserve what you are calling in.',
    color: colors.peach,
  },
  {
    title: 'Morning Intentions',
    description: 'How do you want to feel and act today?',
    color: colors.mint,
  },
  {
    title: 'Evening Reflection',
    description: 'What went well today? What did you learn?',
    color: colors.blue,
  },
  {
    title: 'Dear Universe',
    description: 'Write a message to the universe about what you want.',
    color: colors.pink,
  },
];

function formatDate(value: string) {
  const d = new Date(value);
  if (isNaN(d.getTime())) {
    return '';
  }
  return d.toLocaleDateString();
}

export default function NotesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openNote, setOpenNote] = useState<Note | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const loadNotes = useCallback(async () => {
    try {
      setError('');
      const data = await apiRequest('/api/notes');
      setNotes(data);
    } catch (err: any) {
      setError(err.message || 'Could not load your notes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [loadNotes])
  );

  function openEditor(title: string, description: string, custom: boolean) {
    router.push({
      pathname: '/note-editor',
      params: { title: title, description: description, custom: custom ? '1' : '0' },
    } as any);
  }

  function handleDelete() {
    if (!openNote) {
      return;
    }
    const target = openNote;

    Alert.alert('Delete note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest('/api/notes/' + target._id, 'DELETE');
            setNotes(notes.filter((n) => n._id !== target._id));
            setOpenNote(null);
          } catch (err: any) {
            setDeleteError(err.message || 'Could not delete the note.');
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}
      >
        <Text style={styles.title}>Notes</Text>
        <Text style={styles.subtitle}>Pick a prompt and start writing</Text>

        <TouchableOpacity
          style={styles.banner}
          activeOpacity={0.85}
          onPress={() => router.push('/gratitude' as any)}
        >
          <View style={styles.bannerIcon}>
            <Ionicons name="heart-outline" size={26} color={colors.purple} />
          </View>
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerTitle}>Gratitude Journal</Text>
            <Text style={styles.bannerSubtitle}>Write what you are thankful for</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.purple} />
        </TouchableOpacity>

        <View style={styles.grid}>
          {PROMPTS.map((p) => (
            <TouchableOpacity
              key={p.title}
              style={[styles.tile, { backgroundColor: p.color }]}
              activeOpacity={0.8}
              onPress={() => openEditor(p.title, p.description, false)}
            >
              <Text style={styles.tileTitle}>{p.title}</Text>
              <Text style={styles.tileDescription}>{p.description}</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={[styles.tile, styles.customTile]}
            activeOpacity={0.8}
            onPress={() => openEditor('', 'Write about anything you like.', true)}
          >
            <Text style={styles.customPlus}>+</Text>
            <Text style={styles.customText}>Custom Topic</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Your Saved Notes</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.purple}
            style={{ marginTop: 16 }}
          />
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {!loading && !error && notes.length === 0 ? (
          <Text style={styles.empty}>
            You have not saved any notes yet. Choose a prompt above to begin.
          </Text>
        ) : null}

        {notes.map((note) => (
          <TouchableOpacity
            key={note._id}
            style={styles.noteCard}
            activeOpacity={0.85}
            onPress={() => {
              setDeleteError('');
              setOpenNote(note);
            }}
          >
            <Text style={styles.noteTitle}>{note.title}</Text>
            <Text style={styles.noteDate}>{formatDate(note.createdAt)}</Text>
            <Text style={styles.notePreview} numberOfLines={2}>
              {note.content}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal
        visible={openNote !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenNote(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            {openNote ? (
              <>
                <Text style={styles.modalTitle}>{openNote.title}</Text>
                <Text style={styles.modalDate}>{formatDate(openNote.createdAt)}</Text>
                <ScrollView style={styles.modalScroll}>
                  <Text style={styles.modalContent}>{openNote.content}</Text>
                </ScrollView>
              </>
            ) : null}

            {deleteError ? <Text style={styles.error}>{deleteError}</Text> : null}

            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setOpenNote(null)}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.purple,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: colors.grayText,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lavender,
    borderRadius: 20,
    padding: 14,
    marginBottom: 20,
  },
  bannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.purple,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: colors.purple,
    opacity: 0.75,
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tile: {
    width: '48%',
    minHeight: 140,
    borderRadius: 20,
    padding: 14,
    marginBottom: 16,
    justifyContent: 'center',
  },
  tileTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.purple,
  },
  tileDescription: {
    fontSize: 12,
    color: colors.purple,
    opacity: 0.75,
    marginTop: 6,
    lineHeight: 17,
  },
  customTile: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.button,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  customPlus: {
    fontSize: 34,
    color: colors.button,
  },
  customText: {
    fontSize: 15,
    color: colors.purple,
    fontWeight: '600',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.purple,
    marginTop: 10,
    marginBottom: 12,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 10,
  },
  empty: {
    fontSize: 14,
    color: colors.grayText,
    textAlign: 'center',
    marginTop: 6,
  },
  noteCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.purple,
  },
  noteDate: {
    fontSize: 12,
    color: colors.grayText,
    marginTop: 2,
    marginBottom: 6,
  },
  notePreview: {
    fontSize: 14,
    color: colors.purple,
    opacity: 0.85,
    lineHeight: 20,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(91, 75, 138, 0.35)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: colors.cream,
    borderRadius: 24,
    padding: 22,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.purple,
    textAlign: 'center',
  },
  modalDate: {
    fontSize: 12,
    color: colors.grayText,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  modalScroll: {
    marginBottom: 14,
  },
  modalContent: {
    fontSize: 16,
    color: colors.purple,
    lineHeight: 24,
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  closeText: {
    color: colors.grayText,
    fontSize: 15,
  },
});