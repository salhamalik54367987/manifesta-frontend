// File: Manifesta/src/app/_layout.tsx

import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { getToken } from '../api';
import { colors } from '../colors';

export default function RootLayout() {
  const router = useRouter();

  // App khulte hi check karo: token nahi hai to Login screen par bhejo
  useEffect(() => {
    async function check() {
      const token = await getToken();
      if (!token) {
        router.replace('/login' as any);
      }
    }
    check();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.cream },
      }}
    />
  );
}