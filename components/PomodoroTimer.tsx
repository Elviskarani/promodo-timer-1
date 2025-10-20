import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Animated,
  Vibration,
  ScrollView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { TimerMode, Theme, THEMES } from '../constants/timer';
import SettingsSidebar from './SettingsSidebar';

const { width } = Dimensions.get('window');

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface TimerSettings {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  theme: Theme;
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
  const backgroundTimeRef = useRef<number | null>(null);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
    requestNotificationPermissions();
  }, []);

  // Timer logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isActive) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            handleTimerComplete();
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, minutes, seconds]);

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

  // Handle app state for background timer
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(() => {
      // Handle notification tap
    });

    return () => subscription.remove();
  }, []);

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Notification permissions not granted');
    }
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
      // Update current timer if not active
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

  const scheduleNotification = async (title: string, body: string) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: null, // Show immediately
    });
  };

  const handleTimerComplete = async (): Promise<void> => {
    Vibration.vibrate([0, 500, 200, 500]);
    setIsActive(false);

    if (mode === 'work') {
      const newSessions = sessions + 1;
      setSessions(newSessions);
      await scheduleNotification(
        '🎉 Work Session Complete!',
        newSessions % 4 === 0 ? 'Time for a long break!' : 'Time for a short break!'
      );
      if (newSessions % 4 === 0) {
        switchMode('longBreak');
      } else {
        switchMode('shortBreak');
      }
    } else {
      await scheduleNotification(
        '✨ Break Complete!',
        'Ready to get back to work?'
      );
      switchMode('work');
    }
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
  };

  const toggleTimer = (): void => {
    setIsActive(!isActive);
  };

  const resetTimer = (): void => {
    setIsActive(false);
    switchMode(mode);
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

  const getModeLabel = (): string => {
    switch (mode) {
      case 'work':
        return '⚡ WORK MODE';
      case 'shortBreak':
        return '☕ SHORT BREAK';
      case 'longBreak':
        return '🌟 LONG BREAK';
    }
  };

  const formatTime = (time: number): string => {
    return time < 10 ? `0${time}` : `${time}`;
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      `${getModeAccent()}33`,
      `${getModeAccent()}CC`,
    ],
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={getModeColor()} style={styles.gradient}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
        
        {/* Header with Settings Button */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={[styles.settingsButton, { borderColor: getModeAccent() }]}
            onPress={toggleSidebar}
            activeOpacity={0.7}
          >
            <Text style={[styles.settingsIcon, { color: getModeAccent() }]}>⚙</Text>
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <View style={styles.scanLine} />
            <Text style={[styles.headerText, { color: getModeAccent() }]}>
              POMODORO 
            </Text>
            <View style={styles.statusBar}>
              <View style={[styles.statusDot, { backgroundColor: getModeAccent() }]} />
              <Text style={styles.statusText}>
                {isActive ? 'ACTIVE' : 'PAUSED'}
              </Text>
            </View>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        {/* Mode Display */}
        <View style={styles.modeContainer}>
          <Text style={[styles.modeText, { color: getModeAccent() }]}>
            {getModeLabel()}
          </Text>
          <Text style={styles.sessionText}>SESSION: {sessions}</Text>
        </View>

        {/* Timer Display */}
        <View style={styles.timerSection}>
          <Animated.View
            style={[
              styles.timerCircle,
              {
                transform: [{ scale: pulseAnim }],
                borderColor: getModeAccent(),
              },
            ]}
          >
            <Animated.View
              style={[
                styles.innerCircle,
                { backgroundColor: glowColor },
              ]}
            >
              <View style={styles.timerDisplay}>
                <Text style={[styles.timerText, { color: getModeAccent() }]}>
                  {formatTime(minutes)}:{formatTime(seconds)}
                </Text>
                <View style={styles.timerSubtext}>
                  <Text style={styles.timerLabel}>MIN : SEC</Text>
                </View>
              </View>
            </Animated.View>

            {/* Rotating corner decorations */}
            <Animated.View
              style={[
                styles.corner,
                styles.topLeft,
                { transform: [{ rotate: spin }], borderColor: getModeAccent() },
              ]}
            />
            <Animated.View
              style={[
                styles.corner,
                styles.topRight,
                { transform: [{ rotate: spin }], borderColor: getModeAccent() },
              ]}
            />
            <Animated.View
              style={[
                styles.corner,
                styles.bottomLeft,
                { transform: [{ rotate: spin }], borderColor: getModeAccent() },
              ]}
            />
            <Animated.View
              style={[
                styles.corner,
                styles.bottomRight,
                { transform: [{ rotate: spin }], borderColor: getModeAccent() },
              ]}
            />
          </Animated.View>
        </View>

        {/* Control Buttons */}
        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={[styles.button, styles.mainButton, { borderColor: getModeAccent() }]}
            onPress={toggleTimer}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[`${getModeAccent()}1A`, `${getModeAccent()}0D`] as const}
              style={styles.buttonGradient}
            >
              <Text style={[styles.buttonText, { color: getModeAccent() }]}>
                {isActive ? '⏸ PAUSE' : '▶ START'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={resetTimer}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>↻ RESET</Text>
          </TouchableOpacity>
        </View>

        {/* Mode Switcher */}
        <View style={styles.modeSwitcher}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'work' && styles.modeButtonActive,
              mode === 'work' && { borderColor: getModeAccent() },
            ]}
            onPress={() => {
              setIsActive(false);
              switchMode('work');
            }}
          >
            <Text style={[
              styles.modeButtonText,
              mode === 'work' && { color: getModeAccent() }
            ]}>
              WORK
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'shortBreak' && styles.modeButtonActive,
              mode === 'shortBreak' && { borderColor: getModeAccent() },
            ]}
            onPress={() => {
              setIsActive(false);
              switchMode('shortBreak');
            }}
          >
            <Text style={[
              styles.modeButtonText,
              mode === 'shortBreak' && { color: getModeAccent() }
            ]}>
              SHORT
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'longBreak' && styles.modeButtonActive,
              mode === 'longBreak' && { borderColor: getModeAccent() },
            ]}
            onPress={() => {
              setIsActive(false);
              switchMode('longBreak');
            }}
          >
            <Text style={[
              styles.modeButtonText,
              mode === 'longBreak' && { color: getModeAccent() }
            ]}>
              LONG
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tech Lines Decoration */}
        <View style={styles.techLines}>
          <View style={[styles.techLine, { backgroundColor: getModeAccent() }]} />
          <View style={[styles.techLine, { backgroundColor: getModeAccent() }]} />
          <View style={[styles.techLine, { backgroundColor: getModeAccent() }]} />
        </View>
        </ScrollView>
      </LinearGradient>

      {/* Settings Sidebar */}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerSpacer: {
    width: 50,
  },
  settingsButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  settingsIcon: {
    fontSize: 24,
  },
  scanLine: {
    height: 2,
    width: width * 0.4,
    backgroundColor: '#00d4ff',
    opacity: 0.5,
    marginBottom: 15,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 3,
    fontFamily: 'monospace',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  modeContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  modeText: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  sessionText: {
    color: '#fff',
    fontSize: 14,
    marginTop: 8,
    opacity: 0.7,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  timerSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
  },
  timerCircle: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  innerCircle: {
    width: '85%',
    height: '85%',
    borderRadius: width * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  timerDisplay: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: 56,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  timerSubtext: {
    marginTop: 8,
  },
  timerLabel: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.5,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderWidth: 2,
  },
  topLeft: {
    top: -2,
    left: -2,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  topRight: {
    top: -2,
    right: -2,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  controlsContainer: {
    gap: 15,
    marginBottom: 30,
  },
  button: {
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mainButton: {
    borderWidth: 2,
  },
  buttonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  modeSwitcher: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 20,
  },
  modeButton: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  modeButtonActive: {
    borderWidth: 2,
    backgroundColor: 'rgba(0,212,255,0.1)',
  },
  modeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
    fontFamily: 'monospace',
    opacity: 0.7,
  },
  techLines: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 20,
  },
  techLine: {
    height: 2,
    width: 60,
    opacity: 0.3,
  },
});