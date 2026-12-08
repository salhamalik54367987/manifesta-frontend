// File: Manifesta/src/app/gratitude.tsx

import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../api';
import { colors } from '../colors';

type Entry = {
  _id: string;
  text: string;
  keepForever: boolean;
  createdAt: string;
};

type Filter = 'all' | 'kept';

const CARD_COLORS = [
  colors.pink,
  colors.lavender,
  colors.peach,
  colors.mint,
  colors.blue,
];

function formatDate(value: string) {
  const d = new Date(value);
  if (isNaN(d.getTime())) {
    return '';
  }
  return d.toLocaleDateString();
}

export default function GratitudeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const [modalVisible, setModalVisible] = useState(false);
  const [text, setText] = useState('');
  const [keepForever, setKeepForever] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setError('');
        const data = await apiRequest('/api/gratitude');
        setEntries(data);
      } catch (err: any) {
        setError(err.message || 'Could not load your entries.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function openNew() {
    setText('');
    setKeepForever(false);
    setModalError('');
    setModalVisible(true);
  }

  async function handleSave() {
    if (!text.trim()) {
      setModalError('Please write what you are grateful for.');
      return;
    }

    setSaving(true);
    setModalError('');
    try {
      const created = await apiRequest('/api/gratitude', 'POST', {
        text: text.trim(),
        keepForever: keepForever,
      });
      setEntries([created, ...entries]);
      setModalVisible(false);
    } catch (err: any) {
      setModalError(err.message || 'Could not save your entry.');
    } finally {
      setSaving(false);
    }
  }

  function handleLongPress(entry: Entry) {
    Alert.alert('Delete entry', 'Do you want to delete this gratitude entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest('/api/gratitude/' + entry._id, 'DELETE');
            setEntries(entries.filter((e) => e._id !== entry._id));
          } catch (err: any) {
            setError(err.message || 'Could not delete the entry.');
          }
        },
      },
    ]);
  }

  const visibleEntries =
    filter === 'kept' ? entries.filter((e) => e.keepForever) : entries;

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 10 }]}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Gratitude Journal</Text>
        <Text style={styles.subtitle}>Write what you are thankful for</Text>

        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[styles.filterText, filter === 'all' && styles.filterTextActive]}
            >
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'kept' && styles.filterChipActive]}
            onPress={() => setFilter('kept')}
          >
            <Text
              style={[styles.filterText, filter === 'kept' && styles.filterTextActive]}
            >
              Kept Forever
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.newButton} onPress={openNew} activeOpacity={0.8}>
          <Text style={styles.newButtonText}>+ New Gratitude Entry</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.purple}
            style={{ marginTop: 20 }}
          />
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {!loading && !error && visibleEntries.length === 0 ? (
          <Text style={styles.empty}>
            {filter === 'kept'
              ? 'No entries kept forever yet.'
              : 'No entries yet. Add your first one.'}
          </Text>
        ) : null}

        {visibleEntries.map((entry, index) => (
          <TouchableOpacity
            key={entry._id}
            style={[
              styles.card,
              { backgroundColor: CARD_COLORS[index % CARD_COLORS.length] },
            ]}
            activeOpacity={0.85}
            onLongPress={() => handleLongPress(entry)}
            delayLongPress={400}
          >
            <Text style={styles.cardText}>{entry.text}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.cardDate}>{formatDate(entry.createdAt)}</Text>
              {entry.keepForever ? (
                <Text style={styles.cardKept}>Kept forever</Text>
              ) : null}
            </View>
          </TouchableOpacity>
        ))}

        {visibleEntries.length > 0 ? (
          <Text style={styles.hint}>Tip: press and hold an entry to delete it.</Text>
        ) : null}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Gratitude Entry</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Today I am grateful for..."
              placeholderTextColor={colors.grayText}
              value={text}
              onChangeText={setText}
              multiline
              textAlignVertical="top"
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Keep this forever</Text>
              <Switch
                value={keepForever}
                onValueChange={setKeepForever}
                trackColor={{ false: colors.border, true: colors.button }}
                thumbColor={colors.white}
              />
            </View>

            {modalError ? <Text style={styles.error}>{modalError}</Text> : null}

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.saveText}>Save</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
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
    paddingBottom: 40,
  },
  backText: {
    fontSize: 16,
    color: colors.purple,
    fontWeight: '600',
    marginBottom: 10,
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
    marginBottom: 18,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.lavender,
    marginHorizontal: 6,
  },
  filterChipActive: {
    backgroundColor: colors.button,
  },
  filterText: {
    fontSize: 14,
    color: colors.purple,
  },
  filterTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  newButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.button,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 18,
  },
  newButtonText: {
    fontSize: 16,
    color: colors.purple,
    fontWeight: '600',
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
    marginTop: 10,
  },
  card: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  cardText: {
    fontSize: 16,
    color: colors.purple,
    lineHeight: 23,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  cardDate: {
    fontSize: 12,
    color: colors.purple,
    opacity: 0.7,
  },
  cardKept: {
    fontSize: 12,
    color: colors.purple,
    fontWeight: '700',
  },
  hint: {
    fontSize: 12,
    color: colors.grayText,
    textAlign: 'center',
    marginTop: 6,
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.purple,
    textAlign: 'center',
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: colors.purple,
    minHeight: 110,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 6,
  },
  switchLabel: {
    fontSize: 16,
    color: colors.purple,
  },
  saveButton: {
    backgroundColor: colors.button,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  saveText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  cancelText: {
    color: colors.grayText,
    fontSize: 15,
  },
});