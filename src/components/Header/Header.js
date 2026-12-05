import React from 'react';
import { Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';

const ANDROID_TOP_INSET = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

// Prevent Web aria-hidden focus warning when navigating away from a pressed button.
function blurButtonOnWeb() {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const active = document.activeElement;
    if (active && typeof active.blur === 'function') {
      active.blur();
    }
  }
}

export default function Header({
  title,
  subtitle,
  showBrandIcon = false,
  onBackPress,
  rightLabel,
  onRightPress,
  rightElement,
  children,
  style,
}) {
  function handleBack() {
    blurButtonOnWeb();
    if (onBackPress) {
      onBackPress();
    }
  }

  function handleRight() {
    blurButtonOnWeb();
    if (onRightPress) {
      onRightPress();
    }
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.topRow}>
        <View style={styles.leftArea}>
          {onBackPress ? (
            <Pressable
              onPress={handleBack}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}
            >
              <Ionicons name="arrow-back" size={20} color={Colors.textDark} />
            </Pressable>
          ) : null}

          {showBrandIcon ? (
            <View style={styles.brandBadge}>
              <Ionicons name="swap-vertical" size={18} color={Colors.textWhite} />
            </View>
          ) : null}

          <View style={styles.titleBox}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.rightArea}>
          {rightElement ? rightElement : null}

          {rightLabel && onRightPress ? (
            <Pressable
              onPress={handleRight}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={rightLabel === '?' ? 'How it works' : rightLabel}
              style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}
            >
              {rightLabel === '?' ? (
                <Ionicons name="help-circle-outline" size={22} color={Colors.textMuted} />
              ) : (
                <Text style={styles.iconText}>{rightLabel}</Text>
              )}
            </Pressable>
          ) : null}
        </View>
      </View>

      {children ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bgCard,
    paddingTop: ANDROID_TOP_INSET + Spacing.sm,
    paddingHorizontal: Spacing.screenH,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 42,
    gap: Spacing.sm,
  },
  leftArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rightArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.xs,
  },
  brandBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.circle,
    backgroundColor: Colors.bgInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPressed: {
    opacity: 0.7,
  },
  iconText: {
    color: Colors.textDark,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semi,
  },
  titleBox: {
    flex: 1,
  },
  title: {
    color: Colors.textDark,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    letterSpacing: Typography.letterSpacing.tight,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: Typography.size.xs,
    marginTop: 1,
  },
  body: {
    marginTop: Spacing.xs,
  },
});
