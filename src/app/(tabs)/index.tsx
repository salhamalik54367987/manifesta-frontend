// File: Manifesta/src/app/(tabs)/index.tsx

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../colors';

type Tile = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
};

const TILES: Tile[] = [
  {
    title: 'Manifestations',
    subtitle: 'Write what you are calling in',
    icon: 'sparkles-outline',
    color: colors.pink,
    route: '/manifestations',
  },
  {
    title: 'Vision Board',
    subtitle: 'See your dreams come alive',
    icon: 'images-outline',
    color: colors.lavender,
    route: '/vision-board',
  },
  {
    title: 'Notes and Gratitude',
    subtitle: 'Reflect and give thanks',
    icon: 'book-outline',
    color: colors.peach,
    route: '/notes',
  },
  {
    title: 'Affirmations',
    subtitle: 'Words that lift you up',
    icon: 'heart-outline',
    color: colors.mint,
    route: '/affirmations',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 24 }]}
    >
      <Text style={styles.title}>Manifesta</Text>
      <Text style={styles.tagline}>Manifest Your Magic</Text>

      <Text style={styles.welcome}>What would you like to work on today?</Text>

      <View style={styles.grid}>
        {TILES.map((tile) => (
          <TouchableOpacity
            key={tile.title}
            style={[styles.tile, { backgroundColor: tile.color }]}
            onPress={() => router.push(tile.route as any)}
            activeOpacity={0.8}
          >
            <View style={styles.iconCircle}>
              <Ionicons name={tile.icon} size={28} color={colors.purple} />
            </View>
            <Text style={styles.tileTitle}>{tile.title}</Text>
            <Text style={styles.tileSubtitle}>{tile.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>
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
    paddingBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.purple,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: colors.grayText,
    textAlign: 'center',
    marginTop: 4,
  },
  welcome: {
    fontSize: 18,
    color: colors.purple,
    textAlign: 'center',
    marginTop: 28,
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tile: {
    width: '48%',
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    minHeight: 160,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  tileTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.purple,
  },
  tileSubtitle: {
    fontSize: 13,
    color: colors.purple,
    opacity: 0.75,
    marginTop: 4,
  },
});