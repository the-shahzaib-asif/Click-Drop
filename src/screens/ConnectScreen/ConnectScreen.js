import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { Header, StatusBadge } from '../../components';
import { CONNECTION_STATUS, SERVER_CONFIG } from '../../config/constants';
import { setConnected } from '../../slices/session/sessionSlice';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

// Format 6-digit PIN as "482  910" so it is easy to read across screens.
function formatPin(pinText) {
  if (!pinText || pinText.length < 6) {
    return pinText;
  }
  return `${pinText.slice(0, 3)}  ${pinText.slice(3)}`;
}

export default function ConnectScreen({ navigation }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.session);
  const [copied, setCopied] = useState(false);

  // Use real server values once Phase 4 starts; fallback values let us preview now.
  const ipAddress = session.ipAddress || '192.168.43.1';
  const port = session.port || SERVER_CONFIG.PORT;
  const pin = session.pin || '482910';
  const serverUrl = `http://${ipAddress}:${port}`;

  let badgeStatus = 'waiting';
  if (session.status === CONNECTION_STATUS.CONNECTED) {
    badgeStatus = 'connected';
  } else if (
    session.status === CONNECTION_STATUS.DISCONNECTED ||
    session.status === CONNECTION_STATUS.ERROR
  ) {
    badgeStatus = 'disconnected';
  }

  function handleOpenHelp() {
    navigation.navigate('HowItWorks');
  }

  function handleCopyUrl() {
    // Web browser clipboard copy (Phase 6 adds native Android expo-clipboard).
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(serverUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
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
        rightElement={<StatusBadge status={badgeStatus} />}
        rightLabel="?"
        onRightPress={handleOpenHelp}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Clean centered QR frame */}
        <View style={styles.qrSection}>
          <View style={styles.qrCard}>
            <QRCode
              value={serverUrl}
              size={180}
              color={Colors.textDark}
              backgroundColor={Colors.bgCard}
            />
          </View>
          <Text style={styles.qrHint}>Scan with laptop or open address below</Text>
        </View>

        {/* Single clean grouped card for Address and PIN */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailTextBox}>
              <Text style={styles.detailLabel}>LOCAL ADDRESS</Text>
              <Text style={styles.urlText} selectable>
                {serverUrl}
              </Text>
            </View>

            <Pressable
              onPress={handleCopyUrl}
              style={({ pressed }) => [
                styles.copyButton,
                pressed && styles.copyButtonPressed,
              ]}
            >
              <Ionicons
                name={copied ? 'checkmark-outline' : 'copy-outline'}
                size={15}
                color={copied ? Colors.success : Colors.primary}
              />
              <Text style={[styles.copyText, copied && styles.copiedText]}>
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailTextBox}>
              <Text style={styles.detailLabel}>SESSION PIN</Text>
              <Text style={styles.pinText} selectable>
                {formatPin(pin)}
              </Text>
            </View>

            <Ionicons name="lock-closed-outline" size={18} color={Colors.textMuted} />
          </View>
        </View>

        {/* Subtle network note */}
        <View style={styles.networkNote}>
          <Ionicons name="wifi-outline" size={16} color={Colors.textMuted} />
          <Text style={styles.networkNoteText}>
            Same WiFi or Phone Hotspot · Zero internet
          </Text>
        </View>

        {/* Subtle Phase 3 preview link */}
        <Pressable
          onPress={handlePreviewConnect}
          style={({ pressed }) => [styles.previewLink, pressed && styles.previewPressed]}
        >
          <Text style={styles.previewLinkText}>Preview Connected Workspace →</Text>
        </Pressable>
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
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  qrSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  qrCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  qrHint: {
    fontSize: Typography.size.sm,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  detailsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  detailTextBox: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  urlText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  pinText: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    fontFamily: Typography.fontFamily.mono,
    color: Colors.primary,
    letterSpacing: 1,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.sm,
    paddingVertical: 7,
    paddingHorizontal: Spacing.sm,
  },
  copyButtonPressed: {
    opacity: 0.75,
  },
  copyText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
  },
  copiedText: {
    color: Colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  networkNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.lg,
  },
  networkNoteText: {
    fontSize: Typography.size.sm,
    color: Colors.textMuted,
  },
  previewLink: {
    alignSelf: 'center',
    marginTop: Spacing.xl,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  previewPressed: {
    opacity: 0.65,
  },
  previewLinkText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
  },
});
