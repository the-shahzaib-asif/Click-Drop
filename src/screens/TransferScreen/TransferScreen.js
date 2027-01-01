import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  EmptyState,
  Header,
  IconBadge,
  ProgressBar,
  SectionCard,
  StatusBadge,
} from '../../components';
import {
  CONNECTION_STATUS,
  TRANSFER_DIRECTION,
  TRANSFER_STATUS,
} from '../../config/constants';
import { useServer } from '../../hooks/useLocalServer';
import { showConfirm } from '../../utils/alerts';
import { formatFileSize, formatSpeed, getFileVisual } from '../../utils/formatters';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

export default function TransferScreen() {
  const session = useSelector((state) => state.session);
  const items = useSelector((state) => state.transfer.items);
  const { isPickingFile, pickAndSendFile, openFile, shareFile, endClientSession } = useServer();

  const isConnected = session.status === CONNECTION_STATUS.CONNECTED;
  const badgeStatus = isConnected ? 'connected' : 'waiting';
  const deviceName = session.connectedDevice?.name || 'Laptop Browser';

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

  function handleEndSession() {
    showConfirm(
      'End Session',
      'Disconnect from this device and clear session history?',
      'End Session',
      endClientSession
    );
  }

  return (
    <View style={styles.screen}>
      <Header
        title="Transfers"
        subtitle={deviceName}
        rightElement={<StatusBadge status={badgeStatus} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Eye-catching gradient Send File hero card */}
        <LinearGradient
          colors={[Colors.heroStart, Colors.heroMid, Colors.heroEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTopRow}>
            <IconBadge
              name="cloud-upload"
              size={48}
              iconSize={24}
              color={Colors.textWhite}
              bgColor="rgba(255,255,255,0.2)"
            />
            <View style={styles.heroTextBox}>
              <Text style={styles.heroTitle}>Send to {deviceName}</Text>
              <Text style={styles.heroSub}>Photos, videos, PDFs, or zip files</Text>
            </View>
          </View>

          <Pressable
            onPress={pickAndSendFile}
            disabled={isPickingFile}
            style={({ pressed }) => [styles.sendButton, pressed && styles.pressed]}
          >
            {isPickingFile ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Ionicons name="add-circle" size={20} color={Colors.primary} />
            )}
            <Text style={styles.sendButtonText}>
              {isPickingFile ? 'Opening file picker...' : 'Choose & Send File'}
            </Text>
          </Pressable>
        </LinearGradient>

        {/* Active transfers with real-time progress bars */}
        {activeTransfers.length > 0 ? (
          <SectionCard title="Active Transfers">
            {activeTransfers.map((item, index) => {
              const isLast = index === activeTransfers.length - 1;
              const visual = getFileVisual(item.name, item.mimeType);
              const statusText =
                item.status === TRANSFER_STATUS.QUEUED
                  ? 'Waiting for laptop download'
                  : item.speedMbps > 0
                  ? formatSpeed(item.speedMbps)
                  : 'Transferring...';

              return (
                <View key={item.id}>
                  <View style={styles.activeBlock}>
                    <View style={styles.row}>
                      <IconBadge
                        name={visual.icon}
                        size={40}
                        iconSize={19}
                        color={visual.color}
                        bgColor={visual.bg}
                        radius={12}
                      />
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.itemMeta}>
                          {formatFileSize(item.size)} · {statusText}
                        </Text>
                      </View>
                      <View style={styles.activeRight}>
                        <ActivityIndicator size="small" color={Colors.primary} />
                        <Text style={styles.percentText}>
                          {item.status === TRANSFER_STATUS.QUEUED ? 'Ready' : `${item.progress}%`}
                        </Text>
                      </View>
                    </View>
                    <ProgressBar progress={item.status === TRANSFER_STATUS.QUEUED ? 10 : item.progress} style={styles.progressBar} />
                  </View>
                  {!isLast ? <View style={styles.divider} /> : null}
                </View>
              );
            })}
          </SectionCard>
        ) : null}

        {/* Received files from laptop */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>Received Files</Text>
          {receivedFiles.length > 0 ? (
            <Text style={styles.countBadge}>{receivedFiles.length}</Text>
          ) : null}
        </View>

        {receivedFiles.length === 0 ? (
          <EmptyState
            icon="folder-open-outline"
            title="No files received yet"
            message="Drag and drop any file inside your laptop browser to receive it here."
          />
        ) : (
          <SectionCard>
            {receivedFiles.map((item, index) => {
              const isLast = index === receivedFiles.length - 1;
              const visual = getFileVisual(item.name, item.mimeType);

              return (
                <View key={item.id}>
                  <View style={styles.row}>
                    <IconBadge
                      name={visual.icon}
                      size={42}
                      iconSize={20}
                      color={visual.color}
                      bgColor={visual.bg}
                      radius={12}
                    />
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemMeta}>
                        {visual.label} · {formatFileSize(item.size)}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => openFile(item)}
                      style={({ pressed }) => [styles.openChip, pressed && styles.pressed]}
                    >
                      <Text style={styles.openChipText}>Open</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => shareFile(item)}
                      style={({ pressed }) => [styles.shareBtn, pressed && styles.pressed]}
                    >
                      <Ionicons name="share-social-outline" size={17} color={Colors.textMuted} />
                    </Pressable>
                  </View>
                  {!isLast ? <View style={styles.divider} /> : null}
                </View>
              );
            })}
          </SectionCard>
        )}

        {/* Tonal End Session action */}
        <Pressable
          onPress={handleEndSession}
          style={({ pressed }) => [styles.endButton, pressed && styles.pressed]}
        >
          <Ionicons name="power-outline" size={18} color={Colors.danger} />
          <Text style={styles.endButtonText}>End Session</Text>
        </Pressable>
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
  heroCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.hero,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  heroTextBox: { flex: 1 },
  heroTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textWhite,
  },
  heroSub: {
    fontSize: Typography.size.xs,
    color: 'rgba(255,255,255,0.84)',
    marginTop: 2,
  },
  sendButton: {
    height: 48,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.bgCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendButtonText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xxs,
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.textMuted,
  },
  countBadge: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
    backgroundColor: Colors.primaryLight,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.pill,
  },
  activeBlock: { paddingVertical: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemInfo: { flex: 1 },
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
  activeRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  percentText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  progressBar: { marginTop: Spacing.xs },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  openChip: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
    paddingVertical: 7,
    paddingHorizontal: Spacing.md,
  },
  openChipText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  shareBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.bgInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endButton: {
    height: 46,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  endButtonText: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.danger,
  },
  pressed: { opacity: 0.72 },
});
