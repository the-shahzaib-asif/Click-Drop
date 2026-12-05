import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';

// Simple lookup map for each connection state color and short label.
const STATUS_MAP = {
  connected: {
    dotColor: Colors.successDot,
    bgColor: Colors.successBg,
    textColor: Colors.success,
    defaultLabel: 'Connected',
  },
  waiting: {
    dotColor: Colors.warningDot,
    bgColor: Colors.warningBg,
    textColor: Colors.warning,
    defaultLabel: 'Waiting',
  },
  disconnected: {
    dotColor: Colors.danger,
    bgColor: Colors.dangerBg,
    textColor: Colors.danger,
    defaultLabel: 'Offline',
  },
};

export default function StatusBadge({ status = 'waiting', label, style }) {
  const current = STATUS_MAP[status] || STATUS_MAP.waiting;

  return (
    <View style={[styles.badge, { backgroundColor: current.bgColor }, style]}>
      <View style={[styles.dot, { backgroundColor: current.dotColor }]} />
      <Text style={[styles.label, { color: current.textColor }]}>
        {label || current.defaultLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: BorderRadius.pill,
    paddingVertical: 5,
    paddingHorizontal: Spacing.sm,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  label: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
  },
});
