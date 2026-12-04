import React from 'react';
import { Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Layout, Spacing, Typography } from '../../theme';

const ANDROID_TOP_INSET = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

export default function Header({
  title,
  subtitle,
  onBackPress,
  rightLabel,
  onRightPress,
  children,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.topRow}>
        <View style={styles.sideSlot}>
          {onBackPress ? (
            <Pressable
              onPress={onBackPress}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}
            >
              <Text style={styles.iconText}>←</Text>
            </Pressable>
          ) : null}
        </View>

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

        <View style={styles.sideSlot}>
          {rightLabel && onRightPress ? (
            <Pressable
              onPress={onRightPress}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={rightLabel}
              style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}
            >
              <Text style={styles.iconText}>{rightLabel}</Text>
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
    backgroundColor: Colors.bgDark,
    paddingTop: ANDROID_TOP_INSET + Spacing.md,
    paddingHorizontal: Spacing.screenH,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.lg,
    borderBottomRightRadius: BorderRadius.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: Layout.circleSm,
  },
  sideSlot: {
    width: Layout.circleSm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    width: Layout.circleSm,
    height: Layout.circleSm,
    borderRadius: BorderRadius.circle,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  iconText: {
    color: Colors.textWhite,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semi,
  },
  titleBox: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  title: {
    color: Colors.textWhite,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.semi,
    letterSpacing: Typography.letterSpacing.tight,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.primaryLight,
    fontSize: Typography.size.sm,
    marginTop: 2,
    textAlign: 'center',
  },
  body: {
    marginTop: Spacing.md,
  },
});
