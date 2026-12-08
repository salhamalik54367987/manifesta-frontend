// File: Manifesta/src/notifications.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const SETTINGS_KEY = 'manifesta_notification_settings';

export type NotificationSettings = {
  morningEnabled: boolean;
  morningHour: number;
  eveningEnabled: boolean;
  eveningHour: number;
};

export const DEFAULT_SETTINGS: NotificationSettings = {
  morningEnabled: false,
  morningHour: 7,
  eveningEnabled: false,
  eveningHour: 21,
};

// Morning ke time: 6:00 AM se 9:00 AM
export const MORNING_HOURS = [6, 7, 8, 9];

// Evening ke time: 9:00 PM se 12:00 AM (12:00 AM ka matlab hour 0)
export const EVENING_HOURS = [21, 22, 23, 0];

// App khuli ho tab bhi notification dikhe
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// 6 -> "6:00 AM", 21 -> "9:00 PM", 0 -> "12:00 AM"
export function formatHour(hour: number) {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  let display = hour % 12;
  if (display === 0) {
    display = 12;
  }
  return display + ':00 ' + suffix;
}

export async function loadSettings(): Promise<NotificationSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (err) {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: NotificationSettings) {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// Permission maangta hai. Mil jaye to true, warna false.
export async function requestNotificationPermission(): Promise<boolean> {
  if (!Device.isDevice) {
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;

  if (status !== 'granted') {
    const asked = await Notifications.requestPermissionsAsync();
    status = asked.status;
  }

  return status === 'granted';
}

// Purani saari reminders hata ke settings ke hisaab se nayi daily reminders lagata hai
export async function scheduleReminders(settings: NotificationSettings) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (settings.morningEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Good morning',
        body: 'Take a moment to set your intentions for today.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.morningHour,
        minute: 0,
      },
    });
  }

  if (settings.eveningEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Evening reflection',
        body: 'What are you grateful for today?',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.eveningHour,
        minute: 0,
      },
    });
  }
}