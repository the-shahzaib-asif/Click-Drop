import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { Header, SecondaryButton, StatusBadge } from '../../components';
import {
  CONNECTION_STATUS,
  TRANSFER_DIRECTION,
  TRANSFER_STATUS,
} from '../../config/constants';
import { clearTransfers } from '../../slices/transfer/transferSlice';
import { formatFileSize, formatTime } from '../../utils/formatters';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

// Return a simple label and color for each transfer status.
function getStatusDetails(status) {
  if (status === TRANSFER_STATUS.COMPLETED) {
    return { label: 'Done', color: Colors.success };
  }
  if (status === TRANSFER_STATUS.IN_PROGRESS) {
    return { label: 'Active', color: Colors.primary };
  }
  if (status === TRANSFER_STATUS.FAILED) {
    return { label: 'Failed', color: Colors.danger };
  }
  return { label: 'Queued', color: Colors.warning };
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

    Alert.alert(
      'Clear Session History',
      'Remove all file records from this session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => dispatch(clearTransfers()),
        },
      ]
    );
  }

  return (
    <View style={styles.screen}>
      <Header
        title="Session History"
        subtitle="Files shared during this connection"
      >
        <StatusBadge status={badgeStatus} />
      </Header>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Counter Row */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Ionicons name="arrow-up-circle-outline" size={22} color={Colors.primary} />
            <Text style={styles.summaryNumber}>{sentCount}</Text>
            <Text style={styles.summaryLabel}>Sent</Text>
          </View>

          <View style={styles.summaryCard}>
            <Ionicons name="arrow-down-circle-outline" size={22} color={Colors.success} />
            <Text style={styles.summaryNumber}>{receivedCount}</Text>
            <Text style={styles.summaryLabel}>Received</Text>
          </View>
        </View>

        {/* Empty State or List of Transfers */}
        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="time-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No transfers yet</Text>
            <Text style={styles.emptyText}>
              Files you send or receive during this session will appear here. History
              clears automatically when the session ends.
            </Text>
          </View>
        ) : (
          <View style={styles.listSection}>
            {items.map((item) => {
              const isSent = item.direction === TRANSFER_DIRECTION.SENT;
              const directionLabel = isSent ? 'Sent' : 'Received';
              const iconName = isSent
                ? 'arrow-up-circle-outline'
                : 'arrow-down-circle-outline';
              const iconColor = isSent ? Colors.primary : Colors.success;
              const statusInfo = getStatusDetails(item.status);

              return (
                <View key={item.id} style={styles.historyCard}>
                  <Ionicons name={iconName} size={24} color={iconColor} />

                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {formatFileSize(item.size)} · {directionLabel} ·{' '}
                      {formatTime(item.createdAt)}
                    </Text>
                  </View>

                  <View style={styles.statusPill}>
                    <View
                      style={[styles.statusDot, { backgroundColor: statusInfo.color }]}
                    />
                    <Text style={styles.statusText}>{statusInfo.label}</Text>
                  </View>
                </View>
              );
            })}

            <SecondaryButton
              title="Clear Session"
              onPress={handleClearSession}
              fullWidth
              style={styles.clearButton}
            />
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
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.subtle,
  },
  summaryNumber: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    marginTop: Spacing.xxs,
  },
  summaryLabel: {
    fontSize: Typography.size.sm,
    color: Colors.textMuted,
  },
  emptyBox: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.card,
  },
  emptyTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    marginTop: Spacing.xs,
  },
  emptyText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  listSection: {
    marginTop: Spacing.xs,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    ...Shadows.subtle,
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 4,
    paddingHorizontal: Spacing.xs,
    gap: 4,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.medium,
    color: Colors.textDark,
  },
  clearButton: {
    marginTop: Spacing.sm,
  },
});
