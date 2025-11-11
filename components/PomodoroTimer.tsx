import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Dimensions,
  Animated,
  Vibration,
  ScrollView,
  AppState,
  AppStateStatus,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { TimerMode, Theme, THEMES } from '../constants/timer';
import SettingsSidebar from './SettingsSidebar';
import TimerHeader from './TimerHeader';
import ModeDisplay from './ModeDisplay';
import TimerDisplay from './TImerDisplay';
import TimerControls from './TimerControls';
import ModeSwitcher from './ModeSwitcher';
import TechDecoration from './TechDecoration';
import AlarmService from '../services/AlarmService';
import { handleBackgroundTimerComplete } from '../services/NotificationTimer';

const { width } = Dimensions.get('window');

// NOTE: Notification handler is configured in index.tsx
// Don't duplicate it here!

interface TimerSettings {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  theme: Theme;
}

interface TimerState {
  targetEndTime: number | null;
  isActive: boolean;
  mode: TimerMode;
  sessions: number;
}

const DEFAULT_SETTINGS: TimerSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  theme: 'cyberpunk',
};

export default function PomodoroTimer() {
  const [minutes, setMinutes] = useState<number>(DEFAULT_SETTINGS.workDuration);
  const [seconds, setSeconds] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [mode, setMode] = useState<TimerMode>('work');
  const [sessions, setSessions] = useState<number>(0);
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const sidebarAnim = useRef(new Animated.Value(-width)).current;
  
  const targetEndTimeRef = useRef<number | null>(null);
  const appState = useRef(AppState.currentState);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load settings on mount
  useEffect(() => {
    requestNotificationPermissions();
    loadSettings();
    loadTimerState();
    // Clear any pending notifications from previous sessions
    Notifications.cancelAllScheduledNotificationsAsync();

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    const notificationSubscription = Notifications.addNotificationResponseReceivedListener(
      async (response) => {
        console.log('✅ Notification tapped:', response);
        
        const data = response.notification.request.content.data;
        if (data?.playAlarm) {
          await AlarmService.playAlarm();
          await handleBackgroundTimerComplete(data.mode, data.sessions);
          
          setTimeout(() => {
            AlarmService.stopAlarm();
          }, 10000);
        }
      }
    );
    
    const notificationReceivedSubscription = Notifications.addNotificationReceivedListener(
      async (notification) => {
        const data = notification.request.content.data;
        if (data?.playAlarm && isActive) {
          await AlarmService.playAlarm();
          await handleBackgroundTimerComplete(data.mode, data.sessions);
          
          setTimeout(() => {
            AlarmService.stopAlarm();
          }, 10000);
        }
      }
    );

    return () => {
      subscription.remove();
      notificationSubscription.remove();
      notificationReceivedSubscription.remove();
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  // Main timer logic
  useEffect(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    if (isActive && targetEndTimeRef.current) {
      timerIntervalRef.current = setInterval(() => {
        updateTimerDisplay();
      }, 100);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isActive]);

  // Save timer state whenever it changes
  useEffect(() => {
    if (isActive) {
      saveTimerState();
    }
  }, [isActive, mode, sessions]);

  // Animations
  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        })
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      rotateAnim.setValue(0);
      glowAnim.setValue(0);
    }
  }, [isActive]);

  const updateTimerDisplay = () => {
    if (!targetEndTimeRef.current) return;

    const now = Date.now();
    const remainingMs = targetEndTimeRef.current - now;

    if (remainingMs <= 0) {
      handleTimerComplete();
    } else {
      const totalSeconds = Math.ceil(remainingMs / 1000);
      const mins = Math.floor(totalSeconds / 60);
      const secs = totalSeconds % 60;
      
      setMinutes(mins);
      setSeconds(secs);
    }
  };

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      if (isActive && targetEndTimeRef.current) {
        const now = Date.now();
        const remainingMs = targetEndTimeRef.current - now;
        
        if (remainingMs <= 0) {
          await handleTimerComplete();
        } else {
          updateTimerDisplay();
        }
      }
    }
    appState.current = nextAppState;
  };

  const saveTimerState = async () => {
    try {
      const state: TimerState = {
        targetEndTime: targetEndTimeRef.current,
        isActive,
        mode,
        sessions,
      };
      await AsyncStorage.setItem('timerState', JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save timer state:', error);
    }
  };

  const loadTimerState = async () => {
    try {
      const saved = await AsyncStorage.getItem('timerState');
      if (saved) {
        const state: TimerState = JSON.parse(saved);
        
        if (state.isActive && state.targetEndTime) {
          const now = Date.now();
          const remainingMs = state.targetEndTime - now;
          
          if (remainingMs > 0) {
            targetEndTimeRef.current = state.targetEndTime;
            setMode(state.mode);
            setSessions(state.sessions);
            setIsActive(true);
            
            const totalSeconds = Math.ceil(remainingMs / 1000);
            setMinutes(Math.floor(totalSeconds / 60));
            setSeconds(totalSeconds % 60);
            
            await scheduleTimerCompleteNotification(totalSeconds);
          } else {
            await AsyncStorage.removeItem('timerState');
            setMode(state.mode);
            setSessions(state.sessions);
            const duration = getCurrentModeDuration(state.mode);
            setMinutes(duration);
            setSeconds(0);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load timer state:', error);
    }
  };

  const getCurrentModeDuration = (timerMode?: TimerMode): number => {
    const m = timerMode || mode;
    switch (m) {
      case 'work':
        return settings.workDuration;
      case 'shortBreak':
        return settings.shortBreakDuration;
      case 'longBreak':
        return settings.longBreakDuration;
    }
  };

  const requestNotificationPermissions = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        Alert.alert(
          'Notifications Required',
          'Please enable notifications to get alerts when your timer completes!',
          [{ text: 'OK' }]
        );
        return false;
      }
    }
    
    return true;
  };

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('pomodoroSettings');
      if (saved) {
        const loadedSettings = JSON.parse(saved);
        setSettings(loadedSettings);
        setMinutes(loadedSettings.workDuration);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async (newSettings: TimerSettings) => {
    try {
      await AsyncStorage.setItem('pomodoroSettings', JSON.stringify(newSettings));
      setSettings(newSettings);
      if (!isActive) {
        const duration = mode === 'work' ? newSettings.workDuration :
                        mode === 'shortBreak' ? newSettings.shortBreakDuration :
                        newSettings.longBreakDuration;
        setMinutes(duration);
        setSeconds(0);
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const scheduleTimerCompleteNotification = async (durationInSeconds: number) => {
    const title = mode === 'work' ? '🎉 Work Session Complete!' : '✨ Break Complete!';
    const body = mode === 'work' 
      ? ((sessions + 1) % 4 === 0 ? 'Time for a long break!' : 'Time for a short break!')
      : 'Ready to get back to work?';

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: false,
        data: { playAlarm: true, mode, sessions },
      },
      trigger: { seconds: Math.max(1, Math.ceil(durationInSeconds)) },
    });
  };



  const handleTimerComplete = async (): Promise<void> => {
    await AlarmService.playAlarm();
    
    setIsActive(false);
    targetEndTimeRef.current = null;
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (mode === 'work') {
      const newSessions = sessions + 1;
      setSessions(newSessions);
      
      if (newSessions % 4 === 0) {
        switchMode('longBreak');
      } else {
        switchMode('shortBreak');
      }
    } else {
      switchMode('work');
    }
    
    setTimeout(() => {
      AlarmService.stopAlarm();
    }, 10000);
  };

  const switchMode = (newMode: TimerMode): void => {
    setMode(newMode);
    let duration: number;
    switch (newMode) {
      case 'work':
        duration = settings.workDuration;
        break;
      case 'shortBreak':
        duration = settings.shortBreakDuration;
        break;
      case 'longBreak':
        duration = settings.longBreakDuration;
        break;
    }
    setMinutes(duration);
    setSeconds(0);
    targetEndTimeRef.current = null;
  };

  const toggleTimer = async (): Promise<void> => {
    if (!isActive) {
      const totalSeconds = minutes * 60 + seconds;
      targetEndTimeRef.current = Date.now() + (totalSeconds * 1000);
      setIsActive(true);
      
      await Notifications.cancelAllScheduledNotificationsAsync();
      await scheduleTimerCompleteNotification(totalSeconds);
    } else {
      setIsActive(false);
      targetEndTimeRef.current = null;
      await Notifications.cancelAllScheduledNotificationsAsync();
    }
  };

  const resetTimer = async (): Promise<void> => {
    setIsActive(false);
    targetEndTimeRef.current = null;
    await Notifications.cancelAllScheduledNotificationsAsync();
    switchMode(mode);
  };

  const handleModeChange = async (newMode: TimerMode) => {
    if (isActive) {
      setIsActive(false);
      await Notifications.cancelAllScheduledNotificationsAsync();
    }
    switchMode(newMode);
  };

  const toggleSidebar = () => {
    const toValue = isSidebarOpen ? -width : 0;
    setIsSidebarOpen(!isSidebarOpen);
    Animated.spring(sidebarAnim, {
      toValue,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const currentTheme = THEMES[settings.theme];

  const getModeColor = (): [string, string, ...string[]] => {
    const colors = currentTheme[mode].gradient;
    return colors as [string, string, ...string[]];
  };

  const getModeAccent = (): string => {
    return currentTheme[mode].accent;
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={getModeColor()} style={styles.gradient}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TimerHeader
            accent={getModeAccent()}
            isActive={isActive}
            onSettingsPress={toggleSidebar}
          />

          <ModeDisplay
            mode={mode}
            sessions={sessions}
            accent={getModeAccent()}
          />

          <TimerDisplay
            minutes={minutes}
            seconds={seconds}
            accent={getModeAccent()}
            pulseAnim={pulseAnim}
            glowAnim={glowAnim}
            rotateAnim={rotateAnim}
          />

          <TimerControls
            isActive={isActive}
            accent={getModeAccent()}
            onToggle={toggleTimer}
            onReset={resetTimer}
          />

          <ModeSwitcher
            currentMode={mode}
            accent={getModeAccent()}
            onModeChange={handleModeChange}
          />

          <TechDecoration accent={getModeAccent()} />
        </ScrollView>
      </LinearGradient>

      <SettingsSidebar
        isOpen={isSidebarOpen}
        onClose={toggleSidebar}
        settings={settings}
        onSave={saveSettings}
        translateX={sidebarAnim}
        currentAccent={getModeAccent()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
});