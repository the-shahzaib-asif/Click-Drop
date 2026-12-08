import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { showAlert, showConfirm } from '../../utils/alerts';
import { formatFileSize } from '../../utils/formatters';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

export default function TransferScreen({ navigation }) {
  const dispatch = useDispatch();
  const session = useSelector((state) => state.session);
  const items = useSelector((state) => state.transfer.items);
  const [showPickerModal, setShowPickerModal] = useState(false);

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
    : 'Laptop Connected';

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
    setShowPickerModal(false);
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
    setShowPickerModal(false);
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
    // TODO (Phase 5): Replace this preview sheet with expo-document-picker.
    setShowPickerModal(true);
  }

  function handleOpenFile(item) {
    // TODO (Phase 5): Open real file using expo-sharing / expo-intent-launcher.
    showAlert(
      'File Preview',
      `"${item.name}" (${formatFileSize(item.size)}) received in demo mode.`
    );
  }

  function handleDisconnect() {
    showConfirm('End Session', 'Disconnect from this laptop?', 'End Session', () => {
      dispatch(setDisconnected({ keepWaiting: false }));
      navigation.replace('Connect');
    });
  }

  return (
    <View style={styles.screen}>
      <Header
        title="Transfers"
        subtitle={deviceLabel}
        rightElement={<StatusBadge status={badgeStatus} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Google Material 3 Tonal Send Card */}
        <View style={styles.sendCard}>
          <View style={styles.sendHeaderRow}>
            <View style={styles.sendIconCircle}>
              <Ionicons name="cloud-upload-outline" size={22} color={Colors.primary} />
            </View>
            <View style={styles.sendTextBox}>
              <Text style={styles.sendTitle}>Send to laptop</Text>
              <Text style={styles.sendSubtitle}>Photos, PDFs, videos, or zip files</Text>
            </View>
          </View>

          <PrimaryButton title="Send File" onPress={handleSendFile} fullWidth />
        </View>

        {/* Active Progress List */}
        {activeTransfers.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sending & Receiving</Text>
            <View style={styles.listCard}>
              {activeTransfers.map((item, index) => {
                const isLast = index === activeTransfers.length - 1;
                return (
                  <View key={item.id}>
                    <View style={styles.itemBlock}>
                      <View style={styles.itemRow}>
                        <View style={styles.fileIconCircle}>
                          <Ionicons
                            name="document-outline"
                            size={18}
                            color={Colors.primary}
                          />
                        </View>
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
                    {!isLast ? <View style={styles.divider} /> : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* Received Files List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Received from laptop</Text>

          {receivedFiles.length === 0 ? (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="folder-open-outline" size={22} color={Colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No files received yet</Text>
              <Text style={styles.emptyText}>Files dropped on laptop appear here</Text>
            </View>
          ) : (
            <View style={styles.listCard}>
              {receivedFiles.map((item, index) => {
                const isLast = index === receivedFiles.length - 1;
                return (
                  <View key={item.id}>
                    <View style={styles.itemRowPadding}>
                      <View style={[styles.fileIconCircle, styles.fileIconDone]}>
                        <Ionicons
                          name="document-outline"
                          size={18}
                          color={Colors.success}
                        />
                      </View>
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.itemMeta}>{formatFileSize(item.size)}</Text>
                      </View>

                      <Pressable
                        onPress={() => handleOpenFile(item)}
                        style={({ pressed }) => [
                          styles.openChip,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.openChipText}>Open</Text>
                      </Pressable>
                    </View>
                    {!isLast ? <View style={styles.divider} /> : null}
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Subtle Tonal End Session Button */}
        <Pressable
          onPress={handleDisconnect}
          style={({ pressed }) => [styles.endButton, pressed && styles.pressed]}
        >
          <Ionicons name="power-outline" size={18} color={Colors.danger} />
          <Text style={styles.endButtonText}>End Session</Text>
        </Pressable>
      </ScrollView>

      {/* Clean Action Sheet Modal for Phase 3 Testing (Works on Web & Android) */}
      <Modal
        visible={showPickerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPickerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Demo Transfer</Text>
            <Text style={styles.modalSubtitle}>
              Choose a sample action to preview file transfer progress and received items:
            </Text>

            <Pressable
              onPress={handleSimulateSending}
              style={({ pressed }) => [styles.modalOption, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-up-circle-outline" size={20} color={Colors.primary} />
              <Text style={styles.modalOptionText}>Simulate Active Upload (65%)</Text>
            </Pressable>

            <Pressable
              onPress={handleSimulateReceived}
              style={({ pressed }) => [styles.modalOption, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-down-circle-outline" size={20} color={Colors.success} />
              <Text style={styles.modalOptionText}>Simulate Received File</Text>
            </Pressable>

            <Pressable
              onPress={() => setShowPickerModal(false)}
              style={({ pressed }) => [styles.modalCancel, pressed && styles.pressed]}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </Pressable>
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
    paddingHorizontal: Spacing.screenH,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  sendCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.card,
  },
  sendHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sendIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendTextBox: {
    flex: 1,
  },
  sendTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  sendSubtitle: {
    fontSize: Typography.size.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
    marginLeft: 2,
  },
  listCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  itemBlock: {
    padding: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemRowPadding: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  fileIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileIconDone: {
    backgroundColor: Colors.successBg,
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
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  progressText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  progressTrack: {
    height: 6,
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
  openChip: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
    paddingVertical: 6,
    paddingHorizontal: Spacing.md,
  },
  openChipText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  emptyBox: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.bgInput,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  emptyTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  emptyText: {
    fontSize: Typography.size.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  endButton: {
    marginTop: Spacing.xl,
    height: 46,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  endButtonText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.danger,
  },
  pressed: {
    opacity: 0.72,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
    padding: Spacing.md,
  },
  modalSheet: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  modalTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  modalSubtitle: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
  },
  modalOptionText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  modalCancel: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    marginTop: Spacing.xs,
  },
  modalCancelText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
  },
});
