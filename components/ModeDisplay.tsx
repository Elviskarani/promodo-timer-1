import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TimerMode } from '../constants/timer';

interface ModeDisplayProps {
  mode: TimerMode;
  sessions: number;
  accent: string;
}

export default function ModeDisplay({ mode, sessions, accent }: ModeDisplayProps) {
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

  return (
    <View style={styles.container}>
      <Text style={[styles.modeText, { color: accent }]}>
        {getModeLabel()}
      </Text>
      <Text style={styles.sessionText}>SESSION: {sessions}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
});