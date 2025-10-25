import React from 'react';
import { StyleSheet, View } from 'react-native';

interface TechDecorationProps {
  accent: string;
}

export default function TechDecoration({ accent }: TechDecorationProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.techLine, { backgroundColor: accent }]} />
      <View style={[styles.techLine, { backgroundColor: accent }]} />
      <View style={[styles.techLine, { backgroundColor: accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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