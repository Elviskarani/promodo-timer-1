import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import PomodoroTimer from '@/components/PomodoroTimer';

export default function Index() {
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