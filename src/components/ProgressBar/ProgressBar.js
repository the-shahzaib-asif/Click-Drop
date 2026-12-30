import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BorderRadius, Colors } from '../../theme';

// Clean rounded progress bar clamped safely between 0 and 100
export default function ProgressBar({
  progress = 0,
  color = Colors.primary,
  trackColor = Colors.bgInput,
  height = 7,
  style,
}) {
  const safePercent = Math.max(0, Math.min(100, Number(progress) || 0));

  return (
    <View style={[styles.track, { height, backgroundColor: trackColor }, style]}>
      <View
        style={[
          styles.fill,
          {
            width: `${safePercent}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: BorderRadius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: BorderRadius.pill,
  },
});
