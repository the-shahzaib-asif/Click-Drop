import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

// Sleek floating pill toast for instant non-blocking feedback
export default function ToastBanner({ message, type = 'info' }) {
  if (!message) {
    return null;
  }

  let iconName = 'checkmark-circle';
  let accentColor = '#22C55E';
  if (type === 'error') {
    iconName = 'alert-circle';
    accentColor = '#F87171';
  } else if (type === 'info') {
    iconName = 'information-circle';
    accentColor = '#60A5FA';
  }

  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={styles.toast}>
        <Ionicons name={iconName} size={18} color={accentColor} />
        <Text style={styles.text} numberOfLines={2}>
          {message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    bottom: 86,
    alignItems: 'center',
    zIndex: 99,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.textDark,
    borderRadius: BorderRadius.pill,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    maxWidth: '94%',
    ...Shadows.hero,
  },
  text: {
    color: Colors.textWhite,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
  },
});
