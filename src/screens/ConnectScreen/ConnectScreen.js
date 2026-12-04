import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { Header, SecondaryButton, StatusBadge } from '../../components';
import { CONNECTION_STATUS, SERVER_CONFIG } from '../../config/constants';
import { setConnected } from '../../slices/session/sessionSlice';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

export default function ConnectScreen({ navigation }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.session);

  // Use real server values once Phase 4 starts; fallback values let us preview the UI now.
  const ipAddress = session.ipAddress || '192.168.43.1';
  const port = session.port || SERVER_CONFIG.PORT;
  const pin = session.pin || '482910';
  const serverUrl = `http://${ipAddress}:${port}`;

  // Convert Redux status into one of the three StatusBadge states.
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

  function handlePreviewConnect() {
    // Temporary Phase 3 preview so we can inspect Transfer, Clipboard, and History screens.
    dispatch(setConnected({ deviceName: 'Laptop (Preview)' }));
    navigation.replace('MainTabs');
  }

  return (
    <View style={styles.screen}>
      {/* Blue curved top header with ? help button and status pill */}
      <Header
        title="Click & Drop"
        subtitle="Click it. Drop it. Done."
        rightLabel="?"
        onRightPress={handleOpenHelp}
      >
        <StatusBadge status={badgeStatus} />
      </Header>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Main pairing card: QR code + local URL + 6-digit PIN */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Connect Your Laptop</Text>
          <Text style={styles.cardSubtitle}>
            Scan this QR code or type the address below in your laptop browser.
          </Text>

          <View style={styles.qrWrapper}>
            <QRCode
              value={serverUrl}
              size={168}
              color={Colors.textDark}
              backgroundColor={Colors.bgCard}
            />
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>LOCAL ADDRESS</Text>
            <Text style={styles.urlText} selectable>
              {serverUrl}
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>6-DIGIT SECURITY PIN</Text>
            <Text style={styles.pinText} selectable>
              {pin}
            </Text>
          </View>
        </View>

        {/* Simple reminder note about WiFi / Hotspot */}
        <View style={styles.tipBox}>
          <Ionicons name="wifi-outline" size={20} color={Colors.primary} />
          <Text style={styles.tipText}>
            Both devices must be on the same WiFi or Phone Hotspot. No internet needed.
          </Text>
        </View>

        {/* Temporary Phase 3 button to preview the connected tabs */}
        <SecondaryButton
          title="Preview Connected Screens"
          onPress={handlePreviewConnect}
          fullWidth
          style={styles.previewButton}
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
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  cardTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xxs,
    marginBottom: Spacing.md,
  },
  qrWrapper: {
    padding: Spacing.md,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  infoBox: {
    width: '100%',
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  infoLabel: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
    letterSpacing: Typography.letterSpacing.button,
    marginBottom: Spacing.xxs,
  },
  urlText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
    textAlign: 'center',
  },
  pinText: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.bold,
    fontFamily: Typography.fontFamily.mono,
    letterSpacing: Typography.letterSpacing.pin,
    color: Colors.textDark,
    textAlign: 'center',
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  tipText: {
    flex: 1,
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.sm,
    color: Colors.textMuted,
  },
  previewButton: {
    marginTop: Spacing.md,
  },
});
