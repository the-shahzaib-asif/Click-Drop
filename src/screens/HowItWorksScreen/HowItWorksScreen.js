import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header, PrimaryButton } from '../../components';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

// Simple list of setup steps so each step card renders with the same clean layout.
const STEPS = [
  {
    number: '1',
    icon: 'wifi-outline',
    title: 'Join Same WiFi or Hotspot',
    description:
      'Connect both your Android phone and laptop to the same WiFi, or turn on your Phone Hotspot.',
  },
  {
    number: '2',
    icon: 'qr-code-outline',
    title: 'Open Local Address on Laptop',
    description:
      'Scan the QR code or open any browser on your laptop and type the address shown on the Connect screen.',
  },
  {
    number: '3',
    icon: 'swap-horizontal-outline',
    title: 'Enter PIN and Start Sharing',
    description:
      'Type the 6-digit security PIN in your laptop browser. Now transfer files and sync clipboard both ways.',
  },
];

export default function HowItWorksScreen({ navigation }) {
  function handleGoBack() {
    navigation.goBack();
  }

  return (
    <View style={styles.screen}>
      {/* Blue curved header with back arrow button */}
      <Header
        title="How It Works"
        subtitle="Connect in 3 easy steps"
        onBackPress={handleGoBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {STEPS.map((step) => (
          <View key={step.number} style={styles.stepCard}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNumber}>{step.number}</Text>
            </View>

            <View style={styles.stepBody}>
              <View style={styles.stepTitleRow}>
                <Ionicons name={step.icon} size={18} color={Colors.primary} />
                <Text style={styles.stepTitle}>{step.title}</Text>
              </View>
              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
          </View>
        ))}

        {/* Hotspot recommendation card for campus / public WiFi users */}
        <View style={styles.hotspotCard}>
          <View style={styles.hotspotHeader}>
            <Ionicons name="bulb-outline" size={20} color={Colors.textOnLight} />
            <Text style={styles.hotspotTitle}>Tip: Phone Hotspot Works Best</Text>
          </View>
          <Text style={styles.hotspotText}>
            University or public WiFi networks often block devices from talking to each
            other. Using your Phone Hotspot works completely offline, uses zero mobile
            data, and gives the fastest file transfer speed.
          </Text>
        </View>

        <PrimaryButton
          title="Got It, Back to Connect"
          onPress={handleGoBack}
          fullWidth
          style={styles.doneButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgLight,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.screenH,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    ...Shadows.subtle,
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.circle,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumber: {
    color: Colors.textWhite,
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
  },
  stepBody: {
    flex: 1,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xxs,
  },
  stepTitle: {
    flex: 1,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  stepDescription: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
  },
  hotspotCard: {
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    padding: Spacing.md,
    marginTop: Spacing.xs,
  },
  hotspotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  hotspotTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textOnLight,
  },
  hotspotText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textDark,
  },
  doneButton: {
    marginTop: Spacing.lg,
  },
});
