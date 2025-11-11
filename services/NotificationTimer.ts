import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface TimerState {
  targetEndTime: number | null;
  isActive: boolean;
  mode: 'work' | 'shortBreak' | 'longBreak';
  sessions: number;
}

export async function scheduleBackgroundNotification(durationInSeconds: number, mode: string, sessions: number) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const title = mode === 'work' ? '🎉 Work Session Complete!' : '✨ Break Complete!';
  const body = mode === 'work' 
    ? ((sessions + 1) % 4 === 0 ? 'Time for a long break!' : 'Time for a short break!')
    : 'Ready to get back to work?';

  const delay = Math.max(1, Math.floor(durationInSeconds));

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.MAX,
        vibrate: [0, 500, 200, 500, 200, 500],
        data: { mode, sessions, playAlarm: true },
        badge: 1,
        sticky: false,
      },
      trigger: {
        seconds: delay,
        channelId: 'default',
      },
    });

    console.log(`✅ Background notification scheduled for ${delay} seconds`);
  } catch (error) {
    console.error('Failed to schedule background notification:', error);
  }
}

export async function handleBackgroundTimerComplete(mode: string, sessions: number) {
  try {
    const saved = await AsyncStorage.getItem('timerState');
    if (!saved) return;

    const state: TimerState = JSON.parse(saved);
    
    // Update state for next session
    const newState: TimerState = {
      ...state,
      isActive: false,
      targetEndTime: null,
    };

    if (mode === 'work') {
      newState.sessions = sessions + 1;
      newState.mode = newState.sessions % 4 === 0 ? 'longBreak' : 'shortBreak';
    } else {
      newState.mode = 'work';
    }

    await AsyncStorage.setItem('timerState', JSON.stringify(newState));
  } catch (error) {
    console.error('Error handling background timer complete:', error);
  }
}