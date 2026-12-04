import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';

const STATUS_MAP = {
  connected: {
    dotColor: Colors.success,
    textColor: Colors.textDark,
    defaultLabel: 'Connected',
  },
  waiting: {
    dotColor: Colors.warning,
    textColor: Colors.textMuted,
    defaultLabel: 'Waiting for laptop...',
  },
  disconnected: {
    dotColor: Colors.danger,
    textColor: Colors.danger,
    defaultLabel: 'Disconnected',
  },
};

export default function StatusBadge({ status = 'waiting', label, style }) {
  const current = STATUS_MAP[status] || STATUS_MAP.waiting;

  return (
    <View style={[styles.badge, style]}>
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
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  label: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
  },
});
