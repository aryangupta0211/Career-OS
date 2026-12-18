import { Platform } from 'react-native'
import {
  AndroidImportance,
  AndroidNotificationVisibility,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications'

export async function configureAndroidNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return
  await setNotificationChannelAsync('interviews', {
    name: 'Interview Reminders',
    importance: AndroidImportance.HIGH,
    lockscreenVisibility: AndroidNotificationVisibility.PRIVATE,
  })
  await setNotificationChannelAsync('tasks', {
    name: 'Task Deadlines',
    importance: AndroidImportance.DEFAULT,
    lockscreenVisibility: AndroidNotificationVisibility.PRIVATE,
  })
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false
  await configureAndroidNotificationChannels()
  const existing = await getPermissionsAsync()
  if (existing.granted) return true
  const requested = await requestPermissionsAsync()
  return requested.granted
}

export async function scheduleLocalReminder(options: {
  title: string
  body: string
  triggerDate: Date
  channelId: 'interviews' | 'tasks'
}): Promise<string | null> {
  if (Platform.OS === 'web') return null
  if (options.triggerDate.getTime() <= Date.now()) return null
  const granted = await requestNotificationPermission()
  if (!granted) return null

  return scheduleNotificationAsync({
    content: {
      title: options.title,
      body: options.body,
      sound: true,
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DATE,
      date: options.triggerDate,
      channelId: options.channelId,
    },
  })
}
