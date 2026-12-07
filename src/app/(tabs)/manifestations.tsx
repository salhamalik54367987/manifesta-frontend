// File: Manifesta/src/app/(tabs)/manifestations.tsx

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../../api';
import { colors } from '../../colors';

type Manifestation = {
  _id: string;
  text: string;
  color: string;
};

const COLOR_CHOICES = [
  colors.pink,
  colors.lavender,
  colors.peach,
  colors.mint,
  colors.blue,
];

export default function ManifestationsScreen() {
  const insets = useSafeAreaInsets();

  const [items, setItems] = useState<Manifestation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Manifestation | null>(null);
  const [text, setText] = useState('');
  const [color, setColor] = useState(COLOR_CHOICES[0]);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const loadItems = useCallback(async () => {
    try {
      setError('');
      const data = await apiRequest('/api/manifestations');
      setItems(data);
    } catch (err: any) {
      setError(err.message || 'Could not load manifestations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  function openNew() {
    setEditing(null);
    setText('');
    setColor(COLOR_CHOICES[0]);
    setModalError('');
    setModalVisible(true);
  }

  function openEdit(item: Manifestation) {
    setEditing(item);
    setText(item.text);
    setColor(item.color);
    setModalError('');
    setModalVisible(true);
  }

  function closeModal() {
    setModalVisible(false);
  }

  async function handleSave() {
    if (!text.trim()) {
      setModalError('Please write your manifestation.');
      return;
    }

    setSaving(true);
    setModalError('');
    try {
      if (editing) {
        const updated = await apiRequest(
          '/api/manifestations/' + editing._id,
          'PUT',
          { text: text.trim(), color: color }
        );
        setItems(items.map((i) => (i._id === updated._id ? updated : i)));
      } else {
        const created = await apiRequest('/api/manifestations', 'POST', {
          text: text.trim(),
          color: color,
        });
        setItems([created, ...items]);
      }
      setModalVisible(false);
    } catch (err: any) {
      setModalError(err.message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!editing) {
      return;
    }
    const target = editing;

    Alert.alert('Delete manifestation', 'Are you sure you want to delete this?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest('/api/manifestations/' + target._id, 'DELETE');
            setItems(items.filter((i) => i._id !== target._id));
            setModalVisible(false);
          } catch (err: any) {
            setModalError(err.message || 'Could not delete.');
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
        <Text style={styles.title}>Manifestations</Text>
        <Text style={styles.subtitle}>Write what you are calling into your life</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.purple}
            style={{ marginTop: 30 }}
          />
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {!loading ? (
          <View style={styles.grid}>
            {items.map((item) => (
              <TouchableOpacity
                key={item._id}
                style={[styles.tile, { backgroundColor: item.color }]}
                onPress={() => openEdit(item)}
                activeOpacity={0.8}
              >
                <Text style={styles.tileText} numberOfLines={7}>
                  {item.text}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.tile, styles.addTile]}
              onPress={openNew}
              activeOpacity={0.8}
            >
              <Text style={styles.addPlus}>+</Text>
              <Text style={styles.addText}>New Manifestation</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editing ? 'Edit Manifestation' : 'New Manifestation'}
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="I am attracting..."
              placeholderTextColor={colors.grayText}
              value={text}
              onChangeText={setText}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.colorLabel}>Choose a color</Text>
            <View style={styles.colorRow}>
              {COLOR_CHOICES.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    color === c && styles.colorDotSelected,
                  ]}
                />
              ))}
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

            {editing ? (
              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.cancelButton} onPress={closeModal}>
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
    marginBottom: 22,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tile: {
    width: '48%',
    minHeight: 150,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    justifyContent: 'center',
  },
  tileText: {
    fontSize: 16,
    color: colors.purple,
    lineHeight: 22,
  },
  addTile: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.button,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  addPlus: {
    fontSize: 36,
    color: colors.button,
  },
  addText: {
    fontSize: 15,
    color: colors.purple,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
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
  colorLabel: {
    fontSize: 14,
    color: colors.grayText,
    marginTop: 14,
    marginBottom: 8,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  colorDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotSelected: {
    borderColor: colors.purple,
  },
  saveButton: {
    backgroundColor: colors.button,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  saveText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '600',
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