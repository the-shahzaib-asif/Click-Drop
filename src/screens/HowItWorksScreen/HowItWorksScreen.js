import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header, PrimaryButton } from '../../components';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

const STEPS = [
  {
    number: '1',
    title: 'Connect Same WiFi or Hotspot',
    description: 'Join the same WiFi on both devices, or turn on your Phone Hotspot.',
  },
  {
    number: '2',
    title: 'Open Local URL on Laptop',
    description: 'Scan the QR code or type the local address into Chrome or Edge.',
  },
  {
    number: '3',
    title: 'Enter 6-Digit PIN',
    description: 'Type the PIN shown on your phone to unlock file and clipboard sharing.',
  },
];

export default function HowItWorksScreen({ navigation }) {
  function handleGoBack() {
    navigation.goBack();
  }

  return (
    <View style={styles.screen}>
      <Header title="How It Works" onBackPress={handleGoBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Clean single list card with hairline dividers */}
        <View style={styles.stepsCard}>
          {STEPS.map((step, index) => {
            const isLast = index === STEPS.length - 1;
            return (
              <View key={step.number}>
                <View style={styles.stepRow}>
                  <View style={styles.stepCircle}>
                    <Text style={styles.stepNumber}>{step.number}</Text>
                  </View>
                  <View style={styles.stepTextBox}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepDescription}>{step.description}</Text>
                  </View>
                </View>
                {!isLast ? <View style={styles.divider} /> : null}
              </View>
            );
          })}
        </View>

        {/* Clean left-accent callout for Hotspot tip */}
        <View style={styles.tipCard}>
          <View style={styles.tipTitleRow}>
            <Ionicons name="bulb-outline" size={18} color={Colors.primary} />
            <Text style={styles.tipTitle}>Phone Hotspot Works Best</Text>
          </View>
          <Text style={styles.tipText}>
            Campus or public WiFi often blocks local device connections. Phone Hotspot
            needs zero internet data and gives maximum speed.
          </Text>
        </View>

        <PrimaryButton
          title="Back to Connect"
          onPress={handleGoBack}
          fullWidth
          style={styles.backButton}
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
  stepsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.circle,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumber: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  stepTextBox: {
    flex: 1,
  },
  stepTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  stepDescription: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  tipCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  tipTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  tipTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  tipText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
  },
  backButton: {
    marginTop: Spacing.xl,
  },
});
