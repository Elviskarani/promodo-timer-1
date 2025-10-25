import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface TimerControlsProps {
  isActive: boolean;
  accent: string;
  onToggle: () => void;
  onReset: () => void;
}

export default function TimerControls({
  isActive,
  accent,
  onToggle,
  onReset,
}: TimerControlsProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, styles.mainButton, { borderColor: accent }]}
        onPress={onToggle}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[`${accent}1A`, `${accent}0D`] as const}
          style={styles.buttonGradient}
        >
          <Text style={[styles.buttonText, { color: accent }]}>
            {isActive ? '⏸ PAUSE' : '▶ START'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.secondaryButton]}
        onPress={onReset}
        activeOpacity={0.8}
      >
        <Text style={styles.secondaryButtonText}>↻ RESET</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
});