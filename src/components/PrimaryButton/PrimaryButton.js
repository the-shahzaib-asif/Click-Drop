import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';

export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  danger = false,
  fullWidth = false,
  style,
  textStyle,
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        danger && styles.dangerButton,
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && (danger ? styles.dangerPressed : styles.pressed),
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={Colors.textWhite} />
      ) : (
        <Text style={[styles.label, textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.pill,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerButton: {
    backgroundColor: Colors.danger,
  },
  fullWidth: {
    width: '100%',
  },
  pressed: {
    backgroundColor: Colors.primaryDark,
  },
  dangerPressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    color: Colors.textWhite,
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    letterSpacing: Typography.letterSpacing.button,
    textAlign: 'center',
  },
});
