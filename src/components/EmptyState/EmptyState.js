import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import IconBadge from '../IconBadge/IconBadge';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

// Clean reusable empty state card for lists with zero items
export default function EmptyState({ icon, title, message, style }) {
  return (
    <View style={[styles.container, style]}>
      <IconBadge
        name={icon}
        size={48}
        iconSize={22}
        color={Colors.textMuted}
        bgColor={Colors.bgInput}
        style={styles.icon}
      />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    ...Shadows.subtle,
  },
  icon: {
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    textAlign: 'center',
  },
  message: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 260,
  },
});
