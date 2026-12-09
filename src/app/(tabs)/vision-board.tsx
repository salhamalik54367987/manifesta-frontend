// File: Manifesta/src/app/(tabs)/vision-board.tsx

import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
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
  image: string | null;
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

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<VisionItem | null>(null);
  const [captionText, setCaptionText] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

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

  function openNew() {
    setEditing(null);
    setCaptionText('');
    setImageData(null);
    setModalError('');
    setModalVisible(true);
  }

  function openEdit(item: VisionItem) {
    setEditing(item);
    setCaptionText(item.caption || '');
    setImageData(item.image || null);
    setModalError('');
    setModalVisible(true);
  }

  function closeModal() {
    setModalVisible(false);
  }

  async function pickPhoto() {
    setModalError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.4,
        base64: true,
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];
      if (!asset.base64) {
        setModalError('Could not read this photo. Please try another one.');
        return;
      }

      const type = asset.mimeType || 'image/jpeg';
      setImageData('data:' + type + ';base64,' + asset.base64);
    } catch (err: any) {
      setModalError(err.message || 'Could not open your gallery.');
    }
  }

  async function handleSave() {
    if (!imageData && !captionText.trim()) {
      setModalError('Please add a photo or write some text.');
      return;
    }

    setSaving(true);
    setModalError('');
    try {
      const body = {
        image: imageData,
        caption: captionText.trim() ? captionText.trim() : null,
      };

      if (editing) {
        const updated = await apiRequest(
          '/api/visionboard/' + editing._id,
          'PUT',
          body
        );
        setItems(items.map((i) => (i._id === updated._id ? updated : i)));
      } else {
        const created = await apiRequest('/api/visionboard', 'POST', body);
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

    Alert.alert('Delete item', 'Are you sure you want to delete this?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest('/api/visionboard/' + target._id, 'DELETE');
            setItems(items.filter((i) => i._id !== target._id));
            setModalVisible(false);
          } catch (err: any) {
            setModalError(err.message || 'Could not delete.');
          }
        },
      },
    ]);
  }

  // Do columns: ek ek karke left aur right mein baanto
  const leftColumn = items.filter((_, index) => index % 2 === 0);
  const rightColumn = items.filter((_, index) => index % 2 === 1);

  function renderCard(item: VisionItem) {
    const rotateStyle = { transform: [{ rotate: item.rotation + 'deg' }] };

    // Photo nahi hai: sirf text wala card
    if (!item.image) {
      return (
        <View key={item._id} style={styles.cardWrap}>
          <TouchableOpacity
            style={[styles.textCard, rotateStyle]}
            activeOpacity={0.85}
            onPress={() => openEdit(item)}
          >
            <Text style={styles.textCardText}>{item.caption}</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // Photo hai: polaroid
    return (
      <View key={item._id} style={styles.cardWrap}>
        <View style={[styles.polaroid, rotateStyle]}>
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
              onPress={() => openEdit(item)}
            >
              <Text style={styles.stickyText}>{item.caption}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.addNote}
              activeOpacity={0.8}
              onPress={() => openEdit(item)}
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

        <TouchableOpacity
          style={styles.newButton}
          onPress={openNew}
          activeOpacity={0.8}
        >
          <Text style={styles.newButtonText}>+ Add to Vision Board</Text>
        </TouchableOpacity>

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
          {fullItem && fullItem.image ? (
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
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.overlayScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>
                {editing ? 'Edit Vision' : 'New Vision'}
              </Text>

              {imageData ? (
                <Image
                  source={{ uri: imageData }}
                  style={styles.preview}
                  resizeMode="cover"
                />
              ) : null}

              <TouchableOpacity style={styles.photoButton} onPress={pickPhoto}>
                <Text style={styles.photoButtonText}>
                  {imageData ? 'Change Photo' : 'Choose Photo from Gallery'}
                </Text>
              </TouchableOpacity>

              {imageData ? (
                <TouchableOpacity
                  style={styles.removePhotoButton}
                  onPress={() => setImageData(null)}
                >
                  <Text style={styles.removePhotoText}>Remove Photo</Text>
                </TouchableOpacity>
              ) : null}

              <TextInput
                style={styles.modalInput}
                placeholder="Write your vision, for example: My dream car"
                placeholderTextColor={colors.grayText}
                value={captionText}
                onChangeText={setCaptionText}
                multiline
                textAlignVertical="top"
              />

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
          </ScrollView>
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
    marginBottom: 18,
  },
  newButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.button,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
    marginHorizontal: 8,
    marginBottom: 20,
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
  textCard: {
    backgroundColor: colors.pink,
    borderRadius: 8,
    padding: 16,
    minHeight: 110,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  textCardText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.purple,
    textAlign: 'center',
    lineHeight: 26,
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
  },
  overlayScroll: {
    flexGrow: 1,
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
  preview: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: colors.lavender,
  },
  photoButton: {
    backgroundColor: colors.lavender,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  photoButtonText: {
    color: colors.purple,
    fontSize: 15,
    fontWeight: '600',
  },
  removePhotoButton: {
    paddingVertical: 8,
    alignItems: 'center',
    marginBottom: 6,
  },
  removePhotoText: {
    color: colors.danger,
    fontSize: 14,
  },
  modalInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: colors.purple,
    minHeight: 90,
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