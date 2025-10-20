import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Animated,
  TextInput,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Theme, THEMES, THEME_NAMES } from '../constants/timer';

const { width, height } = Dimensions.get('window');

interface TimerSettings {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  theme: Theme;
}

interface SettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TimerSettings;
  onSave: (settings: TimerSettings) => void;
  translateX: Animated.Value;
  currentAccent: string;
}

export default function SettingsSidebar({
  isOpen,
  onClose,
  settings,
  onSave,
  translateX,
  currentAccent,
}: SettingsSidebarProps) {
  const [workDuration, setWorkDuration] = useState(settings.workDuration.toString());
  const [shortBreak, setShortBreak] = useState(settings.shortBreakDuration.toString());
  const [longBreak, setLongBreak] = useState(settings.longBreakDuration.toString());
  const [selectedTheme, setSelectedTheme] = useState<Theme>(settings.theme);

  const handleSave = () => {
    const work = parseInt(workDuration) || 25;
    const short = parseInt(shortBreak) || 5;
    const long = parseInt(longBreak) || 15;

    onSave({
      workDuration: Math.max(1, Math.min(60, work)),
      shortBreakDuration: Math.max(1, Math.min(30, short)),
      longBreakDuration: Math.max(1, Math.min(60, long)),
      theme: selectedTheme,
    });
    onClose();
  };

  const handleReset = () => {
    setWorkDuration('25');
    setShortBreak('5');
    setLongBreak('15');
    setSelectedTheme('cyberpunk');
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={onClose}
        />
      )}

      {/* Sidebar */}
      <Animated.View
        style={[
          styles.sidebar,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        <LinearGradient
          colors={['#1a1a2e', '#16213e', '#0f3460']}
          style={styles.sidebarGradient}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sidebarContent}
          >
            {/* Header */}
            <View style={styles.sidebarHeader}>
              <Text style={[styles.sidebarTitle, { color: currentAccent }]}>
                ⚙ SETTINGS
              </Text>
              <TouchableOpacity
                style={[styles.closeButton, { borderColor: currentAccent }]}
                onPress={onClose}
              >
                <Text style={[styles.closeButtonText, { color: currentAccent }]}>
                  ✕
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            {/* Duration Settings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>⏱ TIMER DURATIONS</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Work Duration (min)</Text>
                <View style={[styles.inputContainer, { borderColor: currentAccent }]}>
                  <TextInput
                    style={styles.input}
                    value={workDuration}
                    onChangeText={setWorkDuration}
                    keyboardType="number-pad"
                    maxLength={2}
                    placeholderTextColor="#666"
                  />
                  <Text style={styles.inputUnit}>MIN</Text>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Short Break (min)</Text>
                <View style={[styles.inputContainer, { borderColor: currentAccent }]}>
                  <TextInput
                    style={styles.input}
                    value={shortBreak}
                    onChangeText={setShortBreak}
                    keyboardType="number-pad"
                    maxLength={2}
                    placeholderTextColor="#666"
                  />
                  <Text style={styles.inputUnit}>MIN</Text>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Long Break (min)</Text>
                <View style={[styles.inputContainer, { borderColor: currentAccent }]}>
                  <TextInput
                    style={styles.input}
                    value={longBreak}
                    onChangeText={setLongBreak}
                    keyboardType="number-pad"
                    maxLength={2}
                    placeholderTextColor="#666"
                  />
                  <Text style={styles.inputUnit}>MIN</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Theme Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎨 THEMES</Text>
              
              {(Object.keys(THEMES) as Theme[]).map((themeKey) => {
                const theme = THEMES[themeKey];
                const isSelected = selectedTheme === themeKey;
                
                return (
                  <TouchableOpacity
                    key={themeKey}
                    style={[
                      styles.themeCard,
                      isSelected && styles.themeCardActive,
                      isSelected && { borderColor: currentAccent },
                    ]}
                    onPress={() => setSelectedTheme(themeKey)}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={theme.work.gradient as [string, string, ...string[]]}
                      style={styles.themePreview}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <View
                        style={[
                          styles.themeAccent,
                          { backgroundColor: theme.work.accent },
                        ]}
                      />
                    </LinearGradient>
                    <View style={styles.themeInfo}>
                      <Text style={[
                        styles.themeName,
                        isSelected && { color: currentAccent }
                      ]}>
                        {THEME_NAMES[themeKey]}
                      </Text>
                      {isSelected && (
                        <Text style={[styles.themeCheck, { color: currentAccent }]}>
                          ✓
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.divider} />

            {/* Action Buttons */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.resetButton]}
                onPress={handleReset}
                activeOpacity={0.8}
              >
                <Text style={styles.resetButtonText}>↻ RESET TO DEFAULT</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.saveButton, { backgroundColor: currentAccent }]}
                onPress={handleSave}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>✓ SAVE CHANGES</Text>
              </TouchableOpacity>
            </View>

            {/* Info */}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 Changes will apply to the next timer session
              </Text>
            </View>
          </ScrollView>
        </LinearGradient>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 999,
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: width * 0.85,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  sidebarGradient: {
    flex: 1,
  },
  sidebarContent: {
    padding: 20,
    paddingTop: 60,
  },
  sidebarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sidebarTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 20,
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 8,
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 18,
    color: '#fff',
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  inputUnit: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  themeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  themeCardActive: {
    borderWidth: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  themePreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  themeAccent: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  themeInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeName: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  themeCheck: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actions: {
    gap: 12,
  },
  actionButton: {
    height: 55,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  saveButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  infoBox: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    padding: 15,
    marginTop: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#00d4ff',
  },
  infoText: {
    color: '#aaa',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
});