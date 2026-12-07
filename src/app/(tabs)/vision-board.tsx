// File: Manifesta/src/app/(tabs)/vision-board.tsx

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Image,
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

type VisionItem = {
  _id: string;
  image: string;
  caption: string | null;
  rotation: number;
  height: number;
};

export default function VisionBoardScreen() {
  const insets = useSafeAreaInsets();

  const [items, setItems] = useState<VisionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [fullItem, setFullItem] = useState<VisionItem | null>(null);

  const [captionItem, setCaptionItem] = useState<VisionItem | null>(null);
  const [captionText, setCaptionText] = useState('');
  const [saving, setSaving] = useState(false);
  const [captionError, setCaptionError] = useState('');

  const loadItems = useCallback(async () => {
    try {
      setError('');
      const data = await apiRequest('/api/visionboard');
      setItems(data);
    } catch (err: any) {
      setError(err.message || 'Could not load your vision board.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  function openCaption(item: VisionItem) {
    setCaptionItem(item);
    setCaptionText(item.caption || '');
    setCaptionError('');
  }

  function closeCaption() {
    setCaptionItem(null);
  }

  async function saveCaption(newCaption: string | null) {
    if (!captionItem) {
      return;
    }

    setSaving(true);
    setCaptionError('');
    try {
      const updated = await apiRequest(
        '/api/visionboard/' + captionItem._id,
        'PUT',
        { caption: newCaption }
      );
      setItems(items.map((i) => (i._id === updated._id ? updated : i)));
      setCaptionItem(null);
    } catch (err: any) {
      setCaptionError(err.message || 'Could not save the note.');
    } finally {
      setSaving(false);
    }
  }

  function handleSaveNote() {
    if (!captionText.trim()) {
      setCaptionError('Please write a note first.');
      return;
    }
    saveCaption(captionText.trim());
  }

  // Do columns: ek ek karke left aur right mein baanto
  const leftColumn = items.filter((_, index) => index % 2 === 0);
  const rightColumn = items.filter((_, index) => index % 2 === 1);

  function renderCard(item: VisionItem) {
    return (
      <View key={item._id} style={styles.cardWrap}>
        <View
          style={[styles.polaroid, { transform: [{ rotate: item.rotation + 'deg' }] }]}
        >
          <TouchableOpacity activeOpacity={0.9} onPress={() => setFullItem(item)}>
            <Image
              source={{ uri: item.image }}
              style={[styles.photo, { height: item.height }]}
              resizeMode="cover"
            />
          </TouchableOpacity>

          {item.caption ? (
            <TouchableOpacity
              style={styles.sticky}
              activeOpacity={0.8}
              onPress={() => openCaption(item)}
            >
              <Text style={styles.stickyText}>{item.caption}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.addNote}
              activeOpacity={0.8}
              onPress={() => openCaption(item)}
            >
              <Text style={styles.addNoteText}>+ add note</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}
      >
        <Text style={styles.title}>Vision Board</Text>
        <Text style={styles.subtitle}>See your dreams come alive</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.purple}
            style={{ marginTop: 30 }}
          />
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {!loading && !error ? (
          <View style={styles.columns}>
            <View style={styles.column}>{leftColumn.map(renderCard)}</View>
            <View style={styles.column}>{rightColumn.map(renderCard)}</View>
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={fullItem !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setFullItem(null)}
      >
        <View style={styles.fullOverlay}>
          {fullItem ? (
            <Image
              source={{ uri: fullItem.image }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          ) : null}
          {fullItem && fullItem.caption ? (
            <Text style={styles.fullCaption}>{fullItem.caption}</Text>
          ) : null}
          <TouchableOpacity
            style={[styles.closeButton, { top: insets.top + 16 }]}
            onPress={() => setFullItem(null)}
          >
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal
        visible={captionItem !== null}
        transparent
        animationType="fade"
        onRequestClose={closeCaption}
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Your note</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Write a little note for this photo..."
              placeholderTextColor={colors.grayText}
              value={captionText}
              onChangeText={setCaptionText}
              multiline
              textAlignVertical="top"
            />

            {captionError ? <Text style={styles.error}>{captionError}</Text> : null}

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveNote}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.saveText}>Save</Text>
              )}
            </TouchableOpacity>

            {captionItem && captionItem.caption ? (
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => saveCaption(null)}
                disabled={saving}
              >
                <Text style={styles.removeText}>Remove note</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.cancelButton} onPress={closeCaption}>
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
    paddingHorizontal: 12,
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
  columns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    width: '50%',
  },
  cardWrap: {
    paddingHorizontal: 6,
    marginBottom: 18,
  },
  polaroid: {
    backgroundColor: colors.white,
    padding: 8,
    paddingBottom: 10,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  photo: {
    width: '100%',
    borderRadius: 3,
    backgroundColor: colors.lavender,
  },
  sticky: {
    backgroundColor: colors.pink,
    borderRadius: 4,
    padding: 8,
    marginTop: 8,
  },
  stickyText: {
    fontSize: 13,
    color: colors.purple,
  },
  addNote: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.button,
    borderRadius: 6,
    paddingVertical: 7,
    alignItems: 'center',
    marginTop: 8,
  },
  addNoteText: {
    fontSize: 13,
    color: colors.grayText,
  },
  fullOverlay: {
    flex: 1,
    backgroundColor: 'rgba(30, 20, 50, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '75%',
  },
  fullCaption: {
    color: colors.white,
    fontSize: 16,
    marginTop: 14,
    paddingHorizontal: 24,
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  closeText: {
    color: colors.purple,
    fontWeight: '700',
    fontSize: 15,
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
    minHeight: 100,
  },
  saveButton: {
    backgroundColor: colors.button,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  saveText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  removeButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  removeText: {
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