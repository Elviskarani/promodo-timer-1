import React from 'react';
import { StyleSheet, Text, View, Dimensions, Animated } from 'react-native';

const { width } = Dimensions.get('window');

interface TimerDisplayProps {
  minutes: number;
  seconds: number;
  accent: string;
  pulseAnim: Animated.Value;
  glowAnim: Animated.Value;
  rotateAnim: Animated.Value;
}

export default function TimerDisplay({
  minutes,
  seconds,
  accent,
  pulseAnim,
  glowAnim,
  rotateAnim,
}: TimerDisplayProps) {
  const formatTime = (time: number): string => {
    return time < 10 ? `0${time}` : `${time}`;
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [`${accent}33`, `${accent}CC`],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.timerCircle,
          {
            transform: [{ scale: pulseAnim }],
            borderColor: accent,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.innerCircle,
            { backgroundColor: glowColor },
          ]}
        >
          <View style={styles.timerContent}>
            <Text style={[styles.timerText, { color: accent }]}>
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
            { transform: [{ rotate: spin }], borderColor: accent },
          ]}
        />
        <Animated.View
          style={[
            styles.corner,
            styles.topRight,
            { transform: [{ rotate: spin }], borderColor: accent },
          ]}
        />
        <Animated.View
          style={[
            styles.corner,
            styles.bottomLeft,
            { transform: [{ rotate: spin }], borderColor: accent },
          ]}
        />
        <Animated.View
          style={[
            styles.corner,
            styles.bottomRight,
            { transform: [{ rotate: spin }], borderColor: accent },
          ]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  timerContent: {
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
});