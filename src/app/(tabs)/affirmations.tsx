// File: Manifesta/src/app/(tabs)/affirmations.tsx

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../../api';
import { colors } from '../../colors';

type Affirmation = {
  id: string;
  text: string;
  color: string;
};

type Filter = 'all' | 'favorites';

const AFFIRMATIONS: Affirmation[] = [
  { id: 'a1', text: 'I am worthy of all the good things coming to me.', color: colors.pink },
  { id: 'a2', text: 'I attract love, abundance and joy into my life.', color: colors.lavender },
  { id: 'a3', text: 'I trust the timing of my life.', color: colors.peach },
  { id: 'a4', text: 'My thoughts create my reality, and I choose positive ones.', color: colors.mint },
  { id: 'a5', text: 'I am grateful for everything I have and everything on its way.', color: colors.blue },
  { id: 'a6', text: 'I release fear and welcome peace.', color: colors.pink },
  { id: 'a7', text: 'I am confident, capable and ready for my dreams.', color: colors.lavender },
  { id: 'a8', text: 'Every day I grow stronger and more aligned with my goals.', color: colors.peach },
  { id: 'a9', text: 'I deserve rest, happiness and success.', color: colors.mint },
  { id: 'a10', text: 'The universe is working in my favor.', color: colors.blue },
];

export default function AffirmationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const loadFavorites = useCallback(async () => {
    try {
      setError('');
      const data = await apiRequest('/api/affirmations/favorites');
      setFavorites(data);
    } catch (err: any) {
      setError(err.message || 'Could not load your favorites.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  async function toggleFavorite(id: string) {
    const wasFavorite = favorites.includes(id);
    setError('');

    // Pehle screen par badlo, phir backend ko batao
    if (wasFavorite) {
      setFavorites(favorites.filter((f) => f !== id));
    } else {
      setFavorites([...favorites, id]);
    }

    try {
      if (wasFavorite) {
        await apiRequest('/api/affirmations/favorites/' + id, 'DELETE');
      } else {
        await apiRequest('/api/affirmations/favorites', 'POST', {
          affirmationId: id,
        });
      }
    } catch (err: any) {
      // Fail hua to wapas purani halat
      if (wasFavorite) {
        setFavorites((current) => [...current, id]);
      } else {
        setFavorites((current) => current.filter((f) => f !== id));
      }
      setError(err.message || 'Could not update your favorite.');
    }
  }

  const visible =
    filter === 'favorites'
      ? AFFIRMATIONS.filter((a) => favorites.includes(a.id))
      : AFFIRMATIONS;

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 10 }]}
    >
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Affirmations</Text>
      <Text style={styles.subtitle}>Words that lift you up</Text>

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
          style={[styles.filterChip, filter === 'favorites' && styles.filterChipActive]}
          onPress={() => setFilter('favorites')}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'favorites' && styles.filterTextActive,
            ]}
          >
            Favorites
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.purple}
          style={{ marginTop: 20 }}
        />
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {!loading && filter === 'favorites' && visible.length === 0 ? (
        <Text style={styles.empty}>
          You have no favorites yet. Tap the heart on any affirmation to save it here.
        </Text>
      ) : null}

      {visible.map((item) => {
        const isFavorite = favorites.includes(item.id);
        return (
          <View key={item.id} style={[styles.card, { backgroundColor: item.color }]}>
            <Text style={styles.cardText}>{item.text}</Text>
            <TouchableOpacity
              style={styles.heartButton}
              onPress={() => toggleFavorite(item.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={28}
                color={isFavorite ? colors.danger : colors.purple}
              />
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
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
    marginBottom: 18,
  },
  filterChip: {
    paddingHorizontal: 20,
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
    lineHeight: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
  },
  cardText: {
    flex: 1,
    fontSize: 17,
    color: colors.purple,
    lineHeight: 25,
    marginRight: 12,
  },
  heartButton: {
    padding: 4,
  },
});