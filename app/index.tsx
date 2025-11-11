import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Platform } from 'react-native';
import PomodoroTimer from '@/components/PomodoroTimer';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
// import { registerBackgroundTask } from '@/services/BackgroundTimer';
import AlarmService from '@/services/AlarmService';

// Setup notification channel for Android
async function setupNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Pomodoro Timer',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 200, 500, 200, 500],
      lightColor: '#00d4ff',
      sound: 'default',
      enableVibrate: true,
      showBadge: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      bypassDnd: true, // Allow notifications even in Do Not Disturb
      description: 'Notifications for Pomodoro timer completion with alarm',
    });
    
    console.log('✅ Notification channel configured');
  }
}

// Configure how notifications behave when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function Index() {
  useEffect(() => {
    setupNotificationChannel();
    requestPermissions();
    // registerBackgroundTask(); // Disabled due to deprecation
    AlarmService.loadAlarmSound();
    
    return () => {
      AlarmService.cleanup();
    };
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        await Notifications.requestPermissionsAsync();
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <PomodoroTimer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});