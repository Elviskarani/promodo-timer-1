import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKGROUND_TIMER_TASK = 'background-timer-task';

interface TimerState {
  targetEndTime: number | null;
  isActive: boolean;
  mode: 'work' | 'shortBreak' | 'longBreak';
  sessions: number;
}

// Define the background task
TaskManager.defineTask(BACKGROUND_TIMER_TASK, async () => {
  try {
    const saved = await AsyncStorage.getItem('timerState');
    if (!saved) return BackgroundFetch.BackgroundFetchResult.NoData;

    const state: TimerState = JSON.parse(saved);
    
    if (!state.isActive || !state.targetEndTime) {
      return BackgroundFetch.BackgroundFetchResult.NoData;
    }

    const now = Date.now();
    const remainingMs = state.targetEndTime - now;

    if (remainingMs <= 0) {
      // Timer completed in background
      await handleBackgroundTimerComplete(state);
      return BackgroundFetch.BackgroundFetchResult.NewData;
    }

    return BackgroundFetch.BackgroundFetchResult.NoData;
  } catch (error) {
    console.error('Background task error:', error);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

async function handleBackgroundTimerComplete(state: TimerState) {
  // Update timer state
  const newState: TimerState = {
    ...state,
    isActive: false,
    targetEndTime: null,
  };

  if (state.mode === 'work') {
    newState.sessions = state.sessions + 1;
    newState.mode = newState.sessions % 4 === 0 ? 'longBreak' : 'shortBreak';
  } else {
    newState.mode = 'work';
  }

  await AsyncStorage.setItem('timerState', JSON.stringify(newState));

  // Send immediate notification
  await Notifications.scheduleNotificationAsync({
    content: {
      title: state.mode === 'work' ? '🎉 Work Session Complete!' : '✨ Break Complete!',
      body: state.mode === 'work' 
        ? (newState.sessions % 4 === 0 ? 'Time for a long break!' : 'Time for a short break!')
        : 'Ready to get back to work?',
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.MAX,
      vibrate: [0, 500, 200, 500],
      data: { backgroundComplete: true },
    },
    trigger: null, // Send immediately
  });
}

export async function registerBackgroundTask() {
  try {
    await BackgroundFetch.registerTaskAsync(BACKGROUND_TIMER_TASK, {
      minimumInterval: 15, // Check every 15 seconds
      stopOnTerminate: false,
      startOnBoot: true,
    });
    console.log('✅ Background task registered');
  } catch (error) {
    console.error('Failed to register background task:', error);
  }
}

export async function unregisterBackgroundTask() {
  try {
    await BackgroundFetch.unregisterTaskAsync(BACKGROUND_TIMER_TASK);
    console.log('Background task unregistered');
  } catch (error) {
    console.error('Failed to unregister background task:', error);
  }
}