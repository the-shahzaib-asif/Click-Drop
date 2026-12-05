import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { Header, StatusBadge } from '../../components';
import {
  CONNECTION_STATUS,
  TRANSFER_DIRECTION,
  TRANSFER_STATUS,
} from '../../config/constants';
import { clearTransfers } from '../../slices/transfer/transferSlice';
import { showConfirm } from '../../utils/alerts';
import { formatFileSize, formatTime } from '../../utils/formatters';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

// Return a simple label and color for each transfer status.
function getStatusDetails(status) {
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

  let badgeStatus = 'waiting';
  if (sessionStatus === CONNECTION_STATUS.CONNECTED) {
    badgeStatus = 'connected';
  } else if (
    sessionStatus === CONNECTION_STATUS.DISCONNECTED ||
    sessionStatus === CONNECTION_STATUS.ERROR
  ) {
    badgeStatus = 'disconnected';
  }

  const sentCount = items.filter(
    (item) => item.direction === TRANSFER_DIRECTION.SENT
  ).length;
  const receivedCount = items.filter(
    (item) => item.direction === TRANSFER_DIRECTION.RECEIVED
  ).length;

  function handleClearSession() {
    if (items.length === 0) {
      return;
    }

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
        subtitle="Current session only"
        rightElement={<StatusBadge status={badgeStatus} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Compact Side-by-Side Stat Cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={styles.sentIconCircle}>
              <Ionicons name="arrow-up" size={16} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.summaryNumber}>{sentCount}</Text>
              <Text style={styles.summaryLabel}>Sent</Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.recvIconCircle}>
              <Ionicons name="arrow-down" size={16} color={Colors.success} />
            </View>
            <View>
              <Text style={styles.summaryNumber}>{receivedCount}</Text>
              <Text style={styles.summaryLabel}>Received</Text>
            </View>
          </View>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="time-outline" size={24} color={Colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No activity yet</Text>
            <Text style={styles.emptyText}>
              Sent and received files appear here until you end the session.
            </Text>
          </View>
        ) : (
          <View style={styles.listSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent files</Text>
              <Pressable
                onPress={handleClearSession}
                style={({ pressed }) => [styles.clearChip, pressed && styles.pressed]}
              >
                <Text style={styles.clearChipText}>Clear all</Text>
              </Pressable>
            </View>

            <View style={styles.listCard}>
              {items.map((item, index) => {
                const isLast = index === items.length - 1;
                const isSent = item.direction === TRANSFER_DIRECTION.SENT;
                const directionLabel = isSent ? 'Sent' : 'Received';
                const iconName = isSent ? 'arrow-up' : 'arrow-down';
                const iconColor = isSent ? Colors.primary : Colors.success;
                const statusInfo = getStatusDetails(item.status);

                return (
                  <View key={item.id}>
                    <View style={styles.historyRow}>
                      <View
                        style={[
                          styles.rowIconCircle,
                          isSent ? styles.sentIconCircle : styles.recvIconCircle,
                        ]}
                      >
                        <Ionicons name={iconName} size={16} color={iconColor} />
                      </View>

                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.itemMeta}>
                          {formatFileSize(item.size)} · {directionLabel} ·{' '}
                          {formatTime(item.createdAt)}
                        </Text>
                      </View>

                      <View
                        style={[styles.statusPill, { backgroundColor: statusInfo.bg }]}
                      >
                        <Text style={[styles.statusText, { color: statusInfo.color }]}>
                          {statusInfo.label}
                        </Text>
                      </View>
                    </View>
                    {!isLast ? <View style={styles.divider} /> : null}
                  </View>
                );
              })}
            </View>
          </View>
        )}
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
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  summaryCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.card,
  },
  sentIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recvIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryNumber: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  summaryLabel: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
  },
  emptyBox: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    ...Shadows.card,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.bgInput,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  emptyTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  emptyText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 260,
  },
  listSection: {
    gap: Spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
  },
  clearChip: {
    paddingVertical: 4,
    paddingHorizontal: Spacing.xs,
  },
  clearChipText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.danger,
  },
  pressed: {
    opacity: 0.65,
  },
  listCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  rowIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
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
  statusPill: {
    borderRadius: BorderRadius.pill,
    paddingVertical: 4,
    paddingHorizontal: Spacing.xs,
  },
  statusText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
});
