// File: Manifesta/src/app/note-editor.tsx

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../api';
import { colors } from '../colors';

export default function NoteEditorScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    title?: string;
    description?: string;
    custom?: string;
  }>();

  const isCustom = params.custom === '1';
  const description = params.description || '';

  const [title, setTitle] = useState(isCustom ? '' : params.title || '');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setError('');

    if (!title.trim()) {
      setError('Please give your note a title.');
      return;
    }

    if (!content.trim()) {
      setError('Please write something first.');
      return;
    }

    setSaving(true);
    try {
      await apiRequest('/api/notes', 'POST', {
        title: title.trim(),
        description: description,
        content: content.trim(),
      });
      router.back();
    } catch (err: any) {
      setError(err.message || 'Could not save your note.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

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
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {isCustom ? (
          <TextInput
            style={styles.titleInput}
            placeholder="Your topic"
            placeholderTextColor={colors.grayText}
            value={title}
            onChangeText={setTitle}
          />
        ) : (
          <Text style={styles.title}>{title}</Text>
        )}

        {description ? <Text style={styles.description}>{description}</Text> : null}

        <TextInput
          style={styles.contentInput}
          placeholder="Start writing here..."
          placeholderTextColor={colors.grayText}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backText: {
    fontSize: 16,
    color: colors.purple,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: colors.button,
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 9,
    minWidth: 80,
    alignItems: 'center',
  },
  saveText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.purple,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.purple,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 8,
  },
  description: {
    fontSize: 15,
    color: colors.grayText,
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 22,
  },
  contentInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
    fontSize: 17,
    color: colors.purple,
    minHeight: 320,
    marginTop: 10,
    lineHeight: 26,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 14,
  },
});