import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

interface TimerHeaderProps {
  accent: string;
  isActive: boolean;
  onSettingsPress: () => void;
}

export default function TimerHeader({ accent, isActive, onSettingsPress }: TimerHeaderProps) {
  return (
    <View style={styles.header}>
      <TouchableOpacity 
        style={[styles.settingsButton, { borderColor: accent }]}
        onPress={onSettingsPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.settingsIcon, { color: accent }]}>⚙</Text>
      </TouchableOpacity>
      
      <View style={styles.headerCenter}>
        <View style={styles.scanLine} />
        <Text style={[styles.headerText, { color: accent }]}>
          POMODORO 
        </Text>
        <View style={styles.statusBar}>
          <View style={[styles.statusDot, { backgroundColor: accent }]} />
          <Text style={styles.statusText}>
            {isActive ? 'ACTIVE' : 'PAUSED'}
          </Text>
        </View>
      </View>

      <View style={styles.headerSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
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
});