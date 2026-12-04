import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { Header, PrimaryButton, StatusBadge } from '../../components';
import {
  CONNECTION_STATUS,
  TRANSFER_DIRECTION,
  TRANSFER_STATUS,
} from '../../config/constants';
import { setDisconnected } from '../../slices/session/sessionSlice';
import {
  addTransferItem,
  completeTransfer,
  updateTransferProgress,
} from '../../slices/transfer/transferSlice';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

// Convert bytes into readable KB or MB text using simple if checks.
function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) {
    return '0 KB';
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export default function TransferScreen({ navigation }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.session);
  const items = useSelector((state) => state.transfer.items);

  // Convert Redux session status for StatusBadge.
  let badgeStatus = 'waiting';
  if (session.status === CONNECTION_STATUS.CONNECTED) {
    badgeStatus = 'connected';
  } else if (
    session.status === CONNECTION_STATUS.DISCONNECTED ||
    session.status === CONNECTION_STATUS.ERROR
  ) {
    badgeStatus = 'disconnected';
  }

  const deviceLabel = session.connectedDevice
    ? session.connectedDevice.name
    : 'Connected to Laptop';

  // Separate active transfers and completed received files using simple filter.
  const activeTransfers = items.filter(
    (item) =>
      item.status === TRANSFER_STATUS.QUEUED ||
      item.status === TRANSFER_STATUS.IN_PROGRESS
  );

  const receivedFiles = items.filter(
    (item) =>
      item.direction === TRANSFER_DIRECTION.RECEIVED &&
      item.status === TRANSFER_STATUS.COMPLETED
  );

  function handleSimulateSending() {
    const id = `demo-send-${Date.now()}`;
    dispatch(
      addTransferItem({
        id,
        name: 'Lecture_Notes.pdf',
        size: 4500000,
        direction: TRANSFER_DIRECTION.SENT,
      })
    );
    dispatch(
      updateTransferProgress({
        id,
        progress: 65,
        speedMbps: 14.2,
      })
    );
  }

  function handleSimulateReceived() {
    const id = `demo-recv-${Date.now()}`;
    dispatch(
      addTransferItem({
        id,
        name: 'Assignment_Slides.pptx',
        size: 2850000,
        direction: TRANSFER_DIRECTION.RECEIVED,
      })
    );
    dispatch(
      completeTransfer({
        id,
        localUri: 'file:///storage/emulated/0/Download/Assignment_Slides.pptx',
      })
    );
  }

  function handleSendFile() {
    // TODO (Phase 5): Replace this preview menu with expo-document-picker + real upload.
    Alert.alert('Send File (Phase 3 Preview)', 'Choose a demo action to test the UI:', [
      { text: 'Simulate Active Send', onPress: handleSimulateSending },
      { text: 'Simulate Received File', onPress: handleSimulateReceived },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function handleOpenFile(item) {
    // TODO (Phase 5): Open the saved file using expo-sharing / expo-intent-launcher.
    Alert.alert(
      'Open File',
      `"${item.name}" opening will work in Phase 5 once real file storage is wired.`
    );
  }

  function handleDisconnect() {
    Alert.alert('Disconnect Session', 'Stop sharing with this laptop?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect',
        style: 'destructive',
        onPress: () => {
          dispatch(setDisconnected({ keepWaiting: false }));
          navigation.replace('Connect');
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <Header title="File Transfer" subtitle={deviceLabel}>
        <StatusBadge status={badgeStatus} />
      </Header>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Send File Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cloud-upload-outline" size={24} color={Colors.primary} />
            <Text style={styles.cardTitle}>Send File to Laptop</Text>
          </View>
          <Text style={styles.cardDescription}>
            Choose any photo, video, PDF, or zip file from your phone.
          </Text>
          <PrimaryButton
            title="Send File"
            onPress={handleSendFile}
            fullWidth
            style={styles.sendButton}
          />
        </View>

        {/* Active Progress Section (shown when a transfer is running) */}
        {activeTransfers.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Transfers</Text>
            {activeTransfers.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <Ionicons name="document-outline" size={22} color={Colors.primary} />
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {formatFileSize(item.size)} · {item.speedMbps.toFixed(1)} MB/s
                    </Text>
                  </View>
                  <Text style={styles.progressText}>{item.progress}%</Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[styles.progressFill, { width: `${item.progress}%` }]}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Received Files Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Received from Laptop</Text>

          {receivedFiles.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="folder-open-outline" size={28} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No received files yet</Text>
              <Text style={styles.emptyText}>
                Files dropped from your laptop browser will show up here.
              </Text>
            </View>
          ) : (
            receivedFiles.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <Ionicons name="document-outline" size={22} color={Colors.success} />
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.itemMeta}>{formatFileSize(item.size)}</Text>
                  </View>

                  <Pressable
                    onPress={() => handleOpenFile(item)}
                    style={({ pressed }) => [
                      styles.openButton,
                      pressed && styles.openButtonPressed,
                    ]}
                  >
                    <Text style={styles.openButtonText}>Open</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        <PrimaryButton
          title="Disconnect"
          danger
          onPress={handleDisconnect}
          fullWidth
          style={styles.disconnectButton}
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
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  cardTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  cardDescription: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  sendButton: {
    marginTop: Spacing.xxs,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  itemCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.subtle,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  itemMeta: {
    fontSize: Typography.size.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  progressText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.pill,
    overflow: 'hidden',
    marginTop: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.pill,
  },
  openButton: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  openButtonPressed: {
    opacity: 0.75,
  },
  openButtonText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
  },
  emptyBox: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
    marginTop: Spacing.xs,
  },
  emptyText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xxs,
  },
  disconnectButton: {
    marginTop: Spacing.xl,
  },
});
