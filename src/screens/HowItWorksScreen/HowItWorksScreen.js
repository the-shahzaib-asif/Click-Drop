import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Header, IconBadge, PrimaryButton, SectionCard } from '../../components';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

const STEPS = [
  {
    number: '1',
    title: 'Join same WiFi or Hotspot',
    description: 'Turn on your Phone Hotspot or connect both devices to the same WiFi router.',
  },
  {
    number: '2',
    title: 'Tap Start Sharing',
    description: 'Click & Drop displays a private local address and a random 6-digit PIN.',
  },
  {
    number: '3',
    title: 'Open URL & enter PIN',
    description: 'Type the address in any laptop or phone browser — or scan the QR code.',
  },
];

const SECURITY_BADGES = [
  { icon: 'lock-closed', label: '6-Digit PIN', color: Colors.primary, bg: Colors.primaryLight },
  { icon: 'person', label: '1 Client Max', color: Colors.success, bg: Colors.successBg },
  { icon: 'timer', label: '15m Timeout', color: Colors.warning, bg: Colors.warningBg },
];

export default function HowItWorksScreen({ navigation }) {
  return (
    <View style={styles.screen}>
      <Header title="How It Works" onBackPress={() => navigation.goBack()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro gradient banner */}
        <LinearGradient
          colors={[Colors.heroStart, Colors.heroEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <IconBadge
            name="flash"
            size={44}
            iconSize={22}
            color={Colors.textWhite}
            bgColor="rgba(255,255,255,0.2)"
          />
          <View style={styles.bannerBody}>
            <Text style={styles.bannerTitle}>Connect in 3 easy steps</Text>
            <Text style={styles.bannerSub}>Works offline with any browser — zero app install</Text>
          </View>
        </LinearGradient>

        {/* Vertical timeline stepper */}
        <SectionCard>
          {STEPS.map((step, index) => {
            const isLast = index === STEPS.length - 1;
            return (
              <View key={step.number} style={styles.stepRow}>
                <View style={styles.rail}>
                  <View style={styles.stepDot}>
                    <Text style={styles.stepNumber}>{step.number}</Text>
                  </View>
                  {!isLast ? <View style={styles.line} /> : null}
                </View>

                <View style={[styles.stepBody, !isLast && styles.stepSpacing]}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDesc}>{step.description}</Text>
                </View>
              </View>
            );
          })}
        </SectionCard>

        {/* Hotspot tip card */}
        <View style={styles.tipCard}>
          <IconBadge name="bulb" size={38} iconSize={19} color={Colors.primary} bgColor={Colors.bgCard} />
          <View style={styles.tipBody}>
            <Text style={styles.tipTitle}>Phone Hotspot is fastest</Text>
            <Text style={styles.tipText}>
              University and public WiFi networks often block device-to-device traffic. Phone Hotspot uses zero mobile data and gives full local speed.
            </Text>
          </View>
        </View>

        {/* Security highlights */}
        <View style={styles.secRow}>
          {SECURITY_BADGES.map((item) => (
            <View key={item.label} style={styles.secTile}>
              <IconBadge name={item.icon} size={32} iconSize={16} color={item.color} bgColor={item.bg} />
              <Text style={styles.secLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <PrimaryButton
          title="Back to Connect"
          onPress={() => navigation.goBack()}
          fullWidth
          style={styles.backBtn}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.screenH,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.hero,
  },
  bannerBody: { flex: 1 },
  bannerTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textWhite,
  },
  bannerSub: {
    fontSize: Typography.size.xs,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  stepRow: { flexDirection: 'row', alignItems: 'stretch', gap: Spacing.sm },
  rail: { alignItems: 'center', width: 32 },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: {
    color: Colors.textWhite,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: '#BFDBFE',
    marginVertical: 4,
    minHeight: 24,
  },
  stepBody: { flex: 1, paddingTop: 2 },
  stepSpacing: { paddingBottom: Spacing.md },
  stepTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  stepDesc: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    marginTop: 2,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  tipBody: { flex: 1 },
  tipTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textOnLight,
  },
  tipText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textDark,
    marginTop: 2,
  },
  secRow: { flexDirection: 'row', gap: Spacing.xs },
  secTile: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    gap: 6,
    ...Shadows.subtle,
  },
  secLabel: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
    textAlign: 'center',
  },
  backBtn: { marginTop: Spacing.xs },
});
