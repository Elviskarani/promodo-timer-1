import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { TimerMode } from '../constants/timer';

interface ModeSwitcherProps {
  currentMode: TimerMode;
  accent: string;
  onModeChange: (mode: TimerMode) => void;
}

export default function ModeSwitcher({
  currentMode,
  accent,
  onModeChange,
}: ModeSwitcherProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.modeButton,
          currentMode === 'work' && styles.modeButtonActive,
          currentMode === 'work' && { borderColor: accent },
        ]}
        onPress={() => onModeChange('work')}
      >
        <Text
          style={[
            styles.modeButtonText,
            currentMode === 'work' && { color: accent },
          ]}
        >
          WORK
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.modeButton,
          currentMode === 'shortBreak' && styles.modeButtonActive,
          currentMode === 'shortBreak' && { borderColor: accent },
        ]}
        onPress={() => onModeChange('shortBreak')}
      >
        <Text
          style={[
            styles.modeButtonText,
            currentMode === 'shortBreak' && { color: accent },
          ]}
        >
          SHORT
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.modeButton,
          currentMode === 'longBreak' && styles.modeButtonActive,
          currentMode === 'longBreak' && { borderColor: accent },
        ]}
        onPress={() => onModeChange('longBreak')}
      >
        <Text
          style={[
            styles.modeButtonText,
            currentMode === 'longBreak' && { color: accent },
          ]}
        >
          LONG
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
});