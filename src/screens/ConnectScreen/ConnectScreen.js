import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { Header, PrimaryButton, StatusBadge } from '../../components';
import { CONNECTION_STATUS, SERVER_CONFIG } from '../../config/constants';
import { resetSession, setConnected, startWaiting } from '../../slices/session/sessionSlice';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

export default function ConnectScreen({ navigation }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.session);
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const isWaiting = session.status === CONNECTION_STATUS.WAITING;
  const ipAddress = session.ipAddress || '192.168.43.1';
  const port = session.port || SERVER_CONFIG.PORT;
  const pin = session.pin || '482910';
  const serverUrl = `http://${ipAddress}:${port}`;
  const pinDigits = pin.split('');

  function handleOpenHelp() {
    navigation.navigate('HowItWorks');
  }

  function handleStartSharing() {
    // Phase 3 preview values; Phase 4 replaces these with the real phone WiFi IP and random PIN.
    dispatch(
      startWaiting({
        ipAddress: '192.168.43.1',
        port: SERVER_CONFIG.PORT,
        pin: '482910',
      })
    );
  }

  function handleStopSharing() {
    setCopied(false);
    setShowQrModal(false);
    dispatch(resetSession());
  }

  function handleCopyUrl() {
    // Update UI feedback immediately so it always responds cleanly on Web and Android.
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(serverUrl).catch(() => {});
    }
  }

  function handlePreviewConnect() {
    // TODO (Phase 4): Remove preview link when real laptop pairing handles navigation.
    dispatch(setConnected({ deviceName: 'Laptop (Preview)' }));
    navigation.replace('MainTabs');
  }

  return (
    <View style={styles.screen}>
      <Header
        title="Click & Drop"
        showBrandIcon
        rightElement={isWaiting ? <StatusBadge status="waiting" label="Waiting" /> : null}
        rightLabel="?"
        onRightPress={handleOpenHelp}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {!isWaiting ? (
          /* Resting Home Screen: Clean Google Quick Share style (no QR / PIN clutter) */
          <View style={styles.readyContainer}>
            <View style={styles.heroCard}>
              <View style={styles.ringOuter}>
                <View style={styles.ringInner}>
                  <View style={styles.ringCore}>
                    <Ionicons name="laptop-outline" size={30} color={Colors.textWhite} />
                  </View>
                </View>
              </View>

              <Text style={styles.heroTitle}>Share with your laptop</Text>
              <Text style={styles.heroSubtitle}>
                Send files and sync clipboard over WiFi or Phone Hotspot. No internet needed.
              </Text>

              <PrimaryButton
                title="Start Sharing"
                onPress={handleStartSharing}
                fullWidth
                style={styles.startButton}
              />
            </View>

            <Pressable
              onPress={handleOpenHelp}
              style={({ pressed }) => [styles.guideRow, pressed && styles.rowPressed]}
            >
              <View style={styles.guideIcon}>
                <Ionicons name="wifi-outline" size={20} color={Colors.primary} />
              </View>
              <View style={styles.guideTextBox}>
                <Text style={styles.guideTitle}>How to connect</Text>
                <Text style={styles.guideSubtitle}>Phone Hotspot recommended for speed</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </Pressable>
          </View>
        ) : (
          /* Active Pairing View: Only shown after tapping "Start Sharing" */
          <View style={styles.waitingContainer}>
            <View style={styles.waitingBanner}>
              <Text style={styles.waitingHeading}>Waiting for laptop</Text>
              <Text style={styles.waitingSubtext}>
                Open the address below in your laptop browser and enter the PIN.
              </Text>
            </View>

            <View style={styles.pairingCard}>
              <View style={styles.pairingRow}>
                <View style={styles.addressBox}>
                  <Text style={styles.fieldLabel}>1. OPEN IN BROWSER</Text>
                  <Text style={styles.urlText} selectable>
                    {serverUrl}
                  </Text>
                </View>

                <Pressable
                  onPress={handleCopyUrl}
                  style={({ pressed }) => [
                    styles.copyChip,
                    copied && styles.copyChipDone,
                    pressed && styles.chipPressed,
                  ]}
                >
                  <Ionicons
                    name={copied ? 'checkmark-outline' : 'copy-outline'}
                    size={16}
                    color={copied ? Colors.success : Colors.primary}
                  />
                  <Text style={[styles.copyText, copied && styles.copyTextDone]}>
                    {copied ? 'Copied' : 'Copy'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.divider} />

              <View style={styles.pinSection}>
                <Text style={styles.fieldLabel}>2. ENTER 6-DIGIT PIN</Text>
                <View style={styles.pinRow}>
                  {pinDigits.map((digit, index) => (
                    <View
                      key={`${index}-${digit}`}
                      style={[styles.pinBox, index === 2 && styles.pinGap]}
                    >
                      <Text style={styles.pinDigit}>{digit}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            {/* Secondary actions: Optional QR modal + Stop */}
            <View style={styles.actionRow}>
              <Pressable
                onPress={() => setShowQrModal(true)}
                style={({ pressed }) => [styles.tonalButton, pressed && styles.chipPressed]}
              >
                <Ionicons name="qr-code-outline" size={18} color={Colors.primary} />
                <Text style={styles.tonalButtonText}>Show QR</Text>
              </Pressable>

              <Pressable
                onPress={handleStopSharing}
                style={({ pressed }) => [styles.stopButton, pressed && styles.chipPressed]}
              >
                <Ionicons name="close-circle-outline" size={18} color={Colors.textMuted} />
                <Text style={styles.stopButtonText}>Stop</Text>
              </Pressable>
            </View>

            {/* Temporary Phase 3 preview chip */}
            <Pressable
              onPress={handlePreviewConnect}
              style={({ pressed }) => [styles.previewChip, pressed && styles.chipPressed]}
            >
              <Text style={styles.previewChipText}>Preview Connected Workspace →</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Optional QR Code Modal (only opens when user taps "Show QR") */}
      <Modal
        visible={showQrModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowQrModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Scan QR Code</Text>
              <Pressable
                onPress={() => setShowQrModal(false)}
                style={({ pressed }) => [styles.closeModalBtn, pressed && styles.chipPressed]}
              >
                <Ionicons name="close" size={20} color={Colors.textDark} />
              </Pressable>
            </View>

            <View style={styles.qrFrame}>
              <QRCode
                value={serverUrl}
                size={190}
                color={Colors.textDark}
                backgroundColor={Colors.bgCard}
              />
            </View>

            <Text style={styles.modalUrl}>{serverUrl}</Text>
          </View>
        </View>
      </Modal>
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
    flexGrow: 1,
    paddingHorizontal: Spacing.screenH,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  readyContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md,
  },
  heroCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    ...Shadows.card,
  },
  ringOuter: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  ringInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#D2E3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCore: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: Typography.size.base,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
    maxWidth: 280,
  },
  startButton: {
    minHeight: 50,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.subtle,
  },
  rowPressed: {
    backgroundColor: Colors.bgInput,
  },
  guideIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideTextBox: {
    flex: 1,
  },
  guideTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  guideSubtitle: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  waitingContainer: {
    gap: Spacing.md,
  },
  waitingBanner: {
    paddingHorizontal: Spacing.xxs,
  },
  waitingHeading: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  waitingSubtext: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    marginTop: Spacing.xxs,
  },
  pairingCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  pairingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  addressBox: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  urlText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  copyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
  },
  copyChipDone: {
    backgroundColor: Colors.successBg,
  },
  copyText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
  },
  copyTextDone: {
    color: Colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  pinSection: {
    padding: Spacing.md,
  },
  pinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  pinBox: {
    flex: 1,
    height: 48,
    marginHorizontal: 3,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.bgInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinGap: {
    marginRight: 10,
  },
  pinDigit: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    fontFamily: Typography.fontFamily.mono,
    color: Colors.primary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tonalButton: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
  },
  tonalButtonText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
  },
  stopButton: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: BorderRadius.pill,
  },
  stopButtonText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
  },
  chipPressed: {
    opacity: 0.72,
  },
  previewChip: {
    alignSelf: 'center',
    marginTop: Spacing.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.bgInput,
  },
  previewChipText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  modalHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  closeModalBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.bgInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrFrame: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgCard,
  },
  modalUrl: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
    color: Colors.textMuted,
    marginTop: Spacing.md,
  },
});
