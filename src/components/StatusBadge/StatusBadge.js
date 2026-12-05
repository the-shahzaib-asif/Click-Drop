import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';

// Simple lookup map for each connection state color and short label.
const STATUS_MAP = {
  connected: {
    dotColor: Colors.success,
    bgColor: Colors.successBg,
    textColor: '#15803D',
    defaultLabel: 'Connected',
  },
  waiting: {
    dotColor: Colors.warning,
    bgColor: Colors.warningBg,
    textColor: '#B45309',
    defaultLabel: 'Waiting',
  },
  disconnected: {
    dotColor: Colors.danger,
    bgColor: Colors.dangerBg,
    textColor: '#B91C1C',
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
    alignSelf: 'flex-start',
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
