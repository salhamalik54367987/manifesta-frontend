// File: Manifesta/src/app/onboarding.tsx

import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { apiRequest } from '../api';
import { colors } from '../colors';

const INTERESTS = [
  'Love',
  'Abundance',
  'Career',
  'Health',
  'Confidence',
  'Inner Peace',
  'Friendship',
  'Family',
  'Creativity',
  'Personal Growth',
  'Travel',
  'Spirituality',
];

const CHIP_COLORS = [
  colors.pink,
  colors.lavender,
  colors.peach,
  colors.mint,
  colors.blue,
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function toggle(item: string) {
    setError('');
    if (selected.includes(item)) {
      setSelected(selected.filter((i) => i !== item));
    } else {
      setSelected([...selected, item]);
    }
  }

  async function handleContinue() {
    if (selected.length === 0) {
      setError('Please choose at least one thing to continue.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await apiRequest('/api/auth/interests', 'PUT', { interests: selected });
      router.replace('/(tabs)' as any);
    } catch (err: any) {
      setError(err.message || 'Could not save your choices.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>What do you want to attract?</Text>
        <Text style={styles.subtitle}>
          Choose as many as you like. You can always change this later.
        </Text>

        <View style={styles.chipWrap}>
          {INTERESTS.map((item, index) => {
            const isSelected = selected.includes(item);
            return (
              <TouchableOpacity
                key={item}
                onPress={() => toggle(item)}
                style={[
                  styles.chip,
                  { backgroundColor: CHIP_COLORS[index % CHIP_COLORS.length] },
                  isSelected && styles.chipSelected,
                ]}
              >
                <Text
                  style={[styles.chipText, isSelected && styles.chipTextSelected]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>Continue</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  container: {
    padding: 24,
    paddingTop: 70,
    paddingBottom: 20,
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
    marginTop: 8,
    marginBottom: 28,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    margin: 6,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipSelected: {
    borderColor: colors.purple,
  },
  chipText: {
    fontSize: 16,
    color: colors.purple,
  },
  chipTextSelected: {
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 18,
  },
  footer: {
    padding: 24,
    paddingBottom: 36,
    backgroundColor: colors.cream,
  },
  button: {
    backgroundColor: colors.button,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
});