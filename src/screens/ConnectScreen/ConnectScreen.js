import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { Header, IconBadge, PulseHero, SectionCard, StatusBadge } from '../../components';
import { CONNECTION_STATUS, SERVER_CONFIG } from '../../config/constants';
import { useServer } from '../../hooks/useLocalServer';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

const FEATURES = [
  { icon: 'wifi', label: 'Offline WiFi', color: Colors.primary, bg: Colors.primaryLight },
  { icon: 'shield-checkmark', label: '6-Digit PIN', color: Colors.success, bg: Colors.successBg },
  { icon: 'flash', label: '64 KB Stream', color: Colors.video, bg: Colors.videoBg },
];

export default function ConnectScreen({ navigation }) {
  const session = useSelector((state) => state.session);
  const {
    isFallbackIp,
    isStarting,
    startServer,
    stopServer,
    refreshIp,
    copyToPhoneClipboard,
  } = useServer();

  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const isWaiting = session.status === CONNECTION_STATUS.WAITING;
  const isError = session.status === CONNECTION_STATUS.ERROR;
  const ipAddress = session.ipAddress || SERVER_CONFIG.DEFAULT_HOTSPOT_IP;
  const port = session.port || SERVER_CONFIG.PORT;
  const pin = session.pin || '------';
  const serverUrl = `http://${ipAddress}:${port}`;
  const pinDigits = pin.split('');

  function handleOpenHelp() {
    navigation.navigate('HowItWorks');
  }

  async function handleCopyUrl() {
    await copyToPhoneClipboard(serverUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  async function handleShareUrl() {
    try {
      await Share.share({
        message: `Open Click & Drop on your browser:\n${serverUrl}\nPIN: ${pin}`,
      });
    } catch (e) {}
  }

  return (
    <View style={styles.screen}>
      <Header
        title="Click & Drop"
        showBrandIcon
        rightElement={isWaiting ? <StatusBadge status="waiting" label="Live" /> : null}
        rightLabel="?"
        onRightPress={handleOpenHelp}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {!isWaiting ? (
          /* Eye-catching resting home screen with royal-blue gradient hero */
          <View style={styles.stack}>
            <LinearGradient
              colors={[Colors.heroStart, Colors.heroMid, Colors.heroEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              <PulseHero icon="laptop-outline" active={false} />

              <Text style={styles.heroTitle}>Share with any browser</Text>
              <Text style={styles.heroSubtitle}>
                Send files and sync clipboard directly over WiFi or Phone Hotspot. No internet needed.
              </Text>

              {isError && session.error ? (
                <View style={styles.errorPill}>
                  <Ionicons name="alert-circle" size={16} color="#FECACA" />
                  <Text style={styles.errorText}>{session.error}</Text>
                </View>
              ) : null}

              <Pressable
                onPress={startServer}
                disabled={isStarting}
                style={({ pressed }) => [
                  styles.heroButton,
                  pressed && styles.pressed,
                  isStarting && styles.disabled,
                ]}
              >
                <Ionicons name="radio" size={18} color={Colors.primary} />
                <Text style={styles.heroButtonText}>
                  {isStarting ? 'Starting Server...' : 'Start Sharing'}
                </Text>
              </Pressable>
            </LinearGradient>

            {/* Compact 3-tile feature strip */}
            <View style={styles.featureRow}>
              {FEATURES.map((item) => (
                <View key={item.label} style={styles.featureTile}>
                  <IconBadge
                    name={item.icon}
                    size={36}
                    iconSize={18}
                    color={item.color}
                    bgColor={item.bg}
                  />
                  <Text style={styles.featureLabel}>{item.label}</Text>
                </View>
              ))}
            </View>

            {/* Guide shortcut card */}
            <Pressable
              onPress={handleOpenHelp}
              style={({ pressed }) => [styles.guideCard, pressed && styles.rowPressed]}
            >
              <IconBadge name="wifi" size={40} iconSize={20} />
              <View style={styles.guideBody}>
                <Text style={styles.guideTitle}>How to connect</Text>
                <Text style={styles.guideSub}>Phone Hotspot gives maximum speed</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </Pressable>
          </View>
        ) : (
          /* Active pairing dashboard shown once local TCP server starts */
          <View style={styles.stack}>
            <LinearGradient
              colors={[Colors.heroStart, Colors.heroEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.liveBanner}
            >
              <View style={styles.liveLeft}>
                <PulseHero icon="wifi" active color={Colors.textWhite} />
              </View>
              <View style={styles.liveTextBox}>
                <Text style={styles.liveTitle}>Waiting for laptop</Text>
                <Text style={styles.liveSub}>
                  Listening on port {port} · 1 device max
                </Text>
                <Pressable onPress={refreshIp} style={styles.refreshBtn}>
                  <Ionicons name="refresh" size={14} color={Colors.textWhite} />
                  <Text style={styles.refreshText}>Refresh IP</Text>
                </Pressable>
              </View>
            </LinearGradient>

            {isFallbackIp ? (
              <View style={styles.ipNotice}>
                <Ionicons name="information-circle" size={18} color={Colors.warning} />
                <Text style={styles.ipNoticeText}>
                  If using Phone Hotspot, 192.168.43.1 usually works. Connect WiFi and tap Refresh IP for your router address.
                </Text>
              </View>
            ) : null}

            <SectionCard>
              <View style={styles.addressRow}>
                <View style={styles.addressBox}>
                  <Text style={styles.fieldLabel}>1. OPEN IN BROWSER</Text>
                  <Text style={styles.urlText} selectable>
                    {serverUrl}
                  </Text>
                </View>

                <View style={styles.urlActions}>
                  <Pressable
                    onPress={handleCopyUrl}
                    style={({ pressed }) => [
                      styles.iconChip,
                      copied && styles.iconChipDone,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={copied ? 'checkmark' : 'copy-outline'}
                      size={16}
                      color={copied ? Colors.success : Colors.primary}
                    />
                    <Text style={[styles.iconChipText, copied && styles.doneText]}>
                      {copied ? 'Copied' : 'Copy'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleShareUrl}
                    style={({ pressed }) => [styles.shareIconBtn, pressed && styles.pressed]}
                  >
                    <Ionicons name="share-outline" size={17} color={Colors.primary} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.pinWrap}>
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
            </SectionCard>

            {/* Optional QR button (great for phone-to-phone) + Stop Server */}
            <View style={styles.actionRow}>
              <Pressable
                onPress={() => setShowQrModal(true)}
                style={({ pressed }) => [styles.qrBtn, pressed && styles.pressed]}
              >
                <Ionicons name="qr-code-outline" size={18} color={Colors.primary} />
                <Text style={styles.qrBtnText}>Show QR</Text>
              </Pressable>

              <Pressable
                onPress={stopServer}
                style={({ pressed }) => [styles.stopBtn, pressed && styles.pressed]}
              >
                <Ionicons name="stop-circle-outline" size={18} color={Colors.danger} />
                <Text style={styles.stopBtnText}>Stop Server</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Optional QR Code Modal for Phone-to-Phone scanning */}
      <Modal
        visible={showQrModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowQrModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Scan to Open</Text>
              <Pressable
                onPress={() => setShowQrModal(false)}
                style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
              >
                <Ionicons name="close" size={20} color={Colors.textDark} />
              </Pressable>
            </View>

            <View style={styles.qrFrame}>
              <QRCode
                value={serverUrl}
                size={196}
                color={Colors.textDark}
                backgroundColor={Colors.bgCard}
              />
            </View>

            <Text style={styles.modalUrl}>{serverUrl}</Text>
            <Text style={styles.modalPin}>PIN: {pin}</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bgLight },
  scroll: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.screenH,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  stack: { gap: Spacing.md },
  heroCard: {
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    ...Shadows.hero,
  },
  heroTitle: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color: Colors.textWhite,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  heroSubtitle: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
    maxWidth: 280,
  },
  errorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(185, 28, 28, 0.35)',
    borderRadius: BorderRadius.sm,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: '#FEE2E2',
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.medium,
  },
  heroButton: {
    width: '100%',
    height: 52,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.bgCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroButtonText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  featureRow: { flexDirection: 'row', gap: Spacing.xs },
  featureTile: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    gap: Spacing.xs,
    ...Shadows.subtle,
  },
  featureLabel: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
    textAlign: 'center',
  },
  guideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  guideBody: { flex: 1 },
  guideTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  guideSub: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  rowPressed: { backgroundColor: Colors.bgInput },
  liveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.hero,
  },
  liveLeft: { width: 92, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  liveTextBox: { flex: 1 },
  liveTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textWhite,
  },
  liveSub: {
    fontSize: Typography.size.xs,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    marginTop: Spacing.xs,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  refreshText: {
    color: Colors.textWhite,
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
  },
  ipNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.warningBg,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
  },
  ipNoticeText: {
    flex: 1,
    fontSize: Typography.size.xs,
    lineHeight: 17,
    color: Colors.warning,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  addressBox: { flex: 1 },
  fieldLabel: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.textMuted,
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  urlText: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  urlActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
  },
  iconChipDone: { backgroundColor: Colors.successBg },
  iconChipText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  doneText: { color: Colors.success },
  shareIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
  pinWrap: { width: '100%' },
  pinRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pinBox: {
    flex: 1,
    height: 50,
    marginHorizontal: 3,
    borderRadius: BorderRadius.sm,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinGap: { marginRight: 10 },
  pinDigit: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    fontFamily: Typography.fontFamily.mono,
    color: Colors.primaryDark,
  },
  actionRow: { flexDirection: 'row', gap: Spacing.sm },
  qrBtn: {
    flex: 1,
    height: 46,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  qrBtnText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  stopBtn: {
    flex: 1,
    height: 46,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  stopBtnText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.danger,
  },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 330,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.xl,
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
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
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
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    marginTop: Spacing.md,
  },
  modalPin: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
    marginTop: 4,
  },
});
