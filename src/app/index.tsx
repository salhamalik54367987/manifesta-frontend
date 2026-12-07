// File: Manifesta/src/app/index.tsx

import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { getToken } from '../api';
import { colors } from '../colors';

export default function Index() {
  const [checking, setChecking] = useState(true);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    async function check() {
      const token = await getToken();
      setHasToken(!!token);
      setChecking(false);
    }
    check();
  }, []);

  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  if (hasToken) {
    return <Redirect href={'/(tabs)' as any} />;
  }

  return <Redirect href={'/login' as any} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.cream,
  },
});