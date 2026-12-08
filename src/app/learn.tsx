// File: Manifesta/src/app/learn.tsx

import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../colors';

type Card = {
  title: string;
  body: string;
  color: string;
};

const CARDS: Card[] = [
  {
    title: 'What is the Law of Attraction?',
    body:
      'The Law of Attraction is the belief that like attracts like. ' +
      'The thoughts and feelings you focus on can shape the experiences ' +
      'and opportunities that come into your life.',
    color: colors.pink,
  },
  {
    title: 'Thoughts Become Things',
    body:
      'What you think about most shapes how you see the world and how you act. ' +
      'When you choose positive and clear thoughts, you start noticing ' +
      'possibilities that you may have missed before.',
    color: colors.lavender,
  },
  {
    title: 'Feeling is the Secret',
    body:
      'It is not only about thinking, it is also about feeling. ' +
      'Imagine your goal as if it is already yours and let yourself feel ' +
      'the joy and peace that come with it.',
    color: colors.peach,
  },
  {
    title: 'Aligned Action',
    body:
      'Dreaming is the start, and action is the bridge. Take small steps ' +
      'every day that match your goals, and trust that each step ' +
      'moves you closer.',
    color: colors.mint,
  },
  {
    title: 'Gratitude Amplifies Manifestation',
    body:
      'Being thankful for what you already have brings your attention to ' +
      'abundance. A grateful heart feels more open, calm and ready to ' +
      'receive more good things.',
    color: colors.blue,
  },
];

export default function LearnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 10 }]}
    >
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>How Law of Attraction Works</Text>
      <Text style={styles.subtitle}>Five simple ideas to guide you</Text>

      {CARDS.map((card) => (
        <View key={card.title} style={[styles.card, { backgroundColor: card.color }]}>
          <Text style={styles.cardTitle}>{card.title}</Text>
          <Text style={styles.cardBody}>{card.body}</Text>
        </View>
      ))}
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
    fontSize: 26,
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
  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.purple,
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 15,
    color: colors.purple,
    lineHeight: 22,
  },
});