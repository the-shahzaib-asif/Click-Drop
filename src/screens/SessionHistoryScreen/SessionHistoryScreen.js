import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  EmptyState,
  Header,
  IconBadge,
  SectionCard,
  StatusBadge,
} from '../../components';
import {
  CONNECTION_STATUS,
  TRANSFER_DIRECTION,
  TRANSFER_STATUS,
} from '../../config/constants';
import { useServer } from '../../hooks/useLocalServer';
import { clearTransfers } from '../../slices/transfer/transferSlice';
import { showConfirm } from '../../utils/alerts';
import { formatFileSize, formatTime, getFileVisual } from '../../utils/formatters';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: TRANSFER_DIRECTION.SENT, label: 'Sent' },
  { key: TRANSFER_DIRECTION.RECEIVED, label: 'Received' },
];

// Return simple label and colors for each transfer status badge
function getStatusStyle(status) {
  if (status === TRANSFER_STATUS.COMPLETED) {
    return { label: 'Done', color: Colors.success, bg: Colors.successBg };
  }
  if (status === TRANSFER_STATUS.IN_PROGRESS) {
    return { label: 'Active', color: Colors.primary, bg: Colors.primaryLight };
  }
  if (status === TRANSFER_STATUS.FAILED) {
    return { label: 'Failed', color: Colors.danger, bg: Colors.dangerBg };
  }
  return { label: 'Queued', color: Colors.warning, bg: Colors.warningBg };
}

export default function SessionHistoryScreen() {
  const dispatch = useDispatch();
  const sessionStatus = useSelector((state) => state.session.status);
  const items = useSelector((state) => state.transfer.items);
  const { openFile } = useServer();

  const [filter, setFilter] = useState('all');

  const badgeStatus = sessionStatus === CONNECTION_STATUS.CONNECTED ? 'connected' : 'waiting';
  const sentCount = items.filter((item) => item.direction === TRANSFER_DIRECTION.SENT).length;
  const receivedCount = items.filter(
    (item) => item.direction === TRANSFER_DIRECTION.RECEIVED
  ).length;
  const totalBytes = items.reduce((sum, item) => sum + (Number(item.size) || 0), 0);

  const visibleItems =
    filter === 'all' ? items : items.filter((item) => item.direction === filter);

  function handleClear() {
    if (items.length === 0) return;
    showConfirm(
      'Clear Session History',
      'Remove all file records from this session?',
      'Clear',
      () => dispatch(clearTransfers())
    );
  }

  return (
    <View style={styles.screen}>
      <Header
        title="History"
        subtitle="Session activity log"
        rightElement={<StatusBadge status={badgeStatus} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 3-tile bento summary stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <IconBadge name="arrow-up" size={32} iconSize={16} />
            <Text style={styles.statNumber}>{sentCount}</Text>
            <Text style={styles.statLabel}>Sent</Text>
          </View>

          <View style={styles.statCard}>
            <IconBadge
              name="arrow-down"
              size={32}
              iconSize={16}
              color={Colors.success}
              bgColor={Colors.successBg}
            />
            <Text style={styles.statNumber}>{receivedCount}</Text>
            <Text style={styles.statLabel}>Received</Text>
          </View>

          <View style={styles.statCard}>
            <IconBadge
              name="layers"
              size={32}
              iconSize={16}
              color={Colors.accentCyan}
              bgColor={Colors.accentCyanLight}
            />
            <Text style={styles.statNumberSmall}>{formatFileSize(totalBytes)}</Text>
            <Text style={styles.statLabel}>Data</Text>
          </View>
        </View>

        {/* Filter chips + Clear all */}
        <View style={styles.filterBar}>
          <View style={styles.chipGroup}>
            {FILTERS.map((entry) => {
              const active = filter === entry.key;
              return (
                <Pressable
                  key={entry.key}
                  onPress={() => setFilter(entry.key)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>
                    {entry.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {items.length > 0 ? (
            <Pressable
              onPress={handleClear}
              style={({ pressed }) => [styles.clearBtn, pressed && styles.pressed]}
            >
              <Text style={styles.clearText}>Clear all</Text>
            </Pressable>
          ) : null}
        </View>

        {visibleItems.length === 0 ? (
          <EmptyState
            icon="time-outline"
            title="No transfers here"
            message="Files you send or receive during this session appear here automatically."
          />
        ) : (
          <SectionCard>
            {visibleItems.map((item, index) => {
              const isLast = index === visibleItems.length - 1;
              const visual = getFileVisual(item.name, item.mimeType);
              const badge = getStatusStyle(item.status);
              const dirLabel = item.direction === TRANSFER_DIRECTION.SENT ? 'Sent' : 'Received';
              const canOpen =
                item.direction === TRANSFER_DIRECTION.RECEIVED &&
                item.status === TRANSFER_STATUS.COMPLETED &&
                item.localUri;

              return (
                <View key={item.id}>
                  <Pressable
                    onPress={canOpen ? () => openFile(item) : undefined}
                    style={({ pressed }) => [
                      styles.row,
                      canOpen && pressed && styles.pressed,
                    ]}
                  >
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
                        {formatFileSize(item.size)} · {dirLabel} · {formatTime(item.createdAt)}
                      </Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.statusText, { color: badge.color }]}>
                        {badge.label}
                      </Text>
                    </View>
                  </Pressable>
                  {!isLast ? <View style={styles.divider} /> : null}
                </View>
              );
            })}
          </SectionCard>
        )}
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
  statsRow: { flexDirection: 'row', gap: Spacing.xs },
  statCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    gap: 4,
    ...Shadows.card,
  },
  statNumber: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  statNumberSmall: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    marginTop: 4,
  },
  statLabel: { fontSize: Typography.size.xs, color: Colors.textMuted },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  chipGroup: { flexDirection: 'row', gap: 6 },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
  },
  filterTextActive: { color: Colors.textWhite },
  clearBtn: { paddingVertical: 4, paddingHorizontal: Spacing.xs },
  clearText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.danger,
  },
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
  statusPill: {
    borderRadius: BorderRadius.pill,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  statusText: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  pressed: { opacity: 0.72 },
});
