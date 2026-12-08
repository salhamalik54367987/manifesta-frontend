// File: Manifesta/src/app/notification-settings.tsx

import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../colors';
import {
    DEFAULT_SETTINGS,
    EVENING_HOURS,
    MORNING_HOURS,
    NotificationSettings,
    formatHour,
    loadSettings,
    requestNotificationPermission,
    saveSettings,
    scheduleReminders,
} from '../notifications';

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const saved = await loadSettings();
      setSettings(saved);
      setLoading(false);
    }
    load();
  }, []);

  function update(changes: Partial<NotificationSettings>) {
    setError('');
    setSettings({ ...settings, ...changes });
  }

  async function handleSave() {
    setError('');
    setSaving(true);

    try {
      const wantsReminders = settings.morningEnabled || settings.eveningEnabled;

      if (wantsReminders) {
        const allowed = await requestNotificationPermission();
        if (!allowed) {
          setError(
            'Notification permission was not given. Please allow notifications on a real phone and try again.'
          );
          setSaving(false);
          return;
        }
      }

      await saveSettings(settings);
      await scheduleReminders(settings);

      Alert.alert(
        'Saved',
        wantsReminders
          ? 'Your daily reminders are set.'
          : 'All reminders are turned off.'
      );
    } catch (err: any) {
      setError(err.message || 'Could not save your settings.');
    } finally {
      setSaving(false);
    }
  }

  function renderChips(
    hours: number[],
    selected: number,
    onSelect: (hour: number) => void,
    enabled: boolean
  ) {
    return (
      <View style={styles.chipRow}>
        {hours.map((hour) => {
          const isSelected = hour === selected;
          return (
            <TouchableOpacity
              key={hour}
              disabled={!enabled}
              onPress={() => onSelect(hour)}
              style={[
                styles.chip,
                isSelected && styles.chipSelected,
                !enabled && styles.chipDisabled,
              ]}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {formatHour(hour)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 10 }]}
    >
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Notification Settings</Text>
      <Text style={styles.subtitle}>Gentle daily reminders for your practice</Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.purple}
          style={{ marginTop: 30 }}
        />
      ) : (
        <>
          <View style={[styles.card, { backgroundColor: colors.peach }]}>
            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Text style={styles.cardTitle}>Morning reminder</Text>
                <Text style={styles.cardSubtitle}>Set your intentions for the day</Text>
              </View>
              <Switch
                value={settings.morningEnabled}
                onValueChange={(value) => update({ morningEnabled: value })}
                trackColor={{ false: colors.border, true: colors.button }}
                thumbColor={colors.white}
              />
            </View>
            {renderChips(
              MORNING_HOURS,
              settings.morningHour,
              (hour) => update({ morningHour: hour }),
              settings.morningEnabled
            )}
          </View>

          <View style={[styles.card, { backgroundColor: colors.lavender }]}>
            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Text style={styles.cardTitle}>Evening reminder</Text>
                <Text style={styles.cardSubtitle}>Reflect and give thanks</Text>
              </View>
              <Switch
                value={settings.eveningEnabled}
                onValueChange={(value) => update({ eveningEnabled: value })}
                trackColor={{ false: colors.border, true: colors.button }}
                thumbColor={colors.white}
              />
            </View>
            {renderChips(
              EVENING_HOURS,
              settings.eveningHour,
              (hour) => update({ eveningHour: hour }),
              settings.eveningEnabled
            )}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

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
        </>
      )}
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
    marginBottom: 22,
  },
  card: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchTextWrap: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.purple,
  },
  cardSubtitle: {
    fontSize: 13,
    color: colors.purple,
    opacity: 0.75,
    marginTop: 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
  },
  chip: {
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipSelected: {
    borderColor: colors.purple,
  },
  chipDisabled: {
    opacity: 0.45,
  },
  chipText: {
    fontSize: 14,
    color: colors.purple,
  },
  chipTextSelected: {
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: colors.button,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  saveText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});