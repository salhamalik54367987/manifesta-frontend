// File: Manifesta/src/app/(tabs)/profile.tsx

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clearToken } from '../../api';
import { colors } from '../../colors';

type MenuItem = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
};

const MENU: MenuItem[] = [
  {
    title: 'Notification Settings',
    icon: 'notifications-outline',
    color: colors.pink,
    route: '/notification-settings',
  },
  {
    title: 'How Law of Attraction Works',
    icon: 'bulb-outline',
    color: colors.lavender,
    route: '/learn',
  },
  {
    title: 'Account Settings',
    icon: 'settings-outline',
    color: colors.peach,
    route: '/account-settings',
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  function handleLogout() {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await clearToken();
          router.replace('/login' as any);
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 24 }]}
    >
      <View style={styles.avatar}>
        <Ionicons name="person" size={52} color={colors.purple} />
      </View>

      <Text style={styles.title}>My Profile</Text>
      <Text style={styles.tagline}>Manifest Your Magic</Text>

      <View style={styles.menu}>
        {MENU.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={() => router.push(item.route as any)}
          >
            <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
              <Ionicons name={item.icon} size={22} color={colors.purple} />
            </View>
            <Text style={styles.menuText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.grayText} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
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
    alignItems: 'center',
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.pink,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.purple,
  },
  tagline: {
    fontSize: 15,
    color: colors.grayText,
    marginTop: 4,
    marginBottom: 28,
  },
  menu: {
    width: '100%',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: colors.purple,
    fontWeight: '600',
  },
  logoutButton: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: colors.danger,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  logoutText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '700',
  },
});