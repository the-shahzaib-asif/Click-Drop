import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { Header, PrimaryButton, SecondaryButton, StatusBadge } from '../../components';
import { CLIPBOARD_SOURCE, CONNECTION_STATUS } from '../../config/constants';
import {
  clearClipboard,
  setClipboardImage,
  setClipboardText,
} from '../../slices/clipboard/clipboardSlice';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

export default function ClipboardScreen() {
  const dispatch = useDispatch();
  const sessionStatus = useSelector((state) => state.session.status);
  const clipboard = useSelector((state) => state.clipboard);

  const [draftText, setDraftText] = useState(clipboard.text);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setDraftText(clipboard.text);
  }, [clipboard.text]);

  let badgeStatus = 'waiting';
  if (sessionStatus === CONNECTION_STATUS.CONNECTED) {
    badgeStatus = 'connected';
  } else if (
    sessionStatus === CONNECTION_STATUS.DISCONNECTED ||
    sessionStatus === CONNECTION_STATUS.ERROR
  ) {
    badgeStatus = 'disconnected';
  }

  let sourceLabel = '';
  if (clipboard.lastSource === CLIPBOARD_SOURCE.PHONE) {
    sourceLabel = 'From Phone';
  } else if (clipboard.lastSource === CLIPBOARD_SOURCE.LAPTOP) {
    sourceLabel = 'From Laptop';
  }

  function showBriefFeedback(message) {
    setFeedback(message);
    setTimeout(() => setFeedback(''), 2000);
  }

  function handleSendText() {
    const cleanText = draftText.trim();
    if (!cleanText) {
      showBriefFeedback('Type or paste text first');
      return;
    }

    // TODO (Phase 6): Also send this text over WebSocket to the connected laptop.
    dispatch(
      setClipboardText({
        text: cleanText,
        source: CLIPBOARD_SOURCE.PHONE,
      })
    );
    showBriefFeedback('Saved to synced clipboard');
  }

  async function handlePasteText() {
    // Web clipboard read when allowed; Phase 6 wires Android expo-clipboard.
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.readText) {
      try {
        const clip = await navigator.clipboard.readText();
        if (clip) {
          setDraftText(clip);
          showBriefFeedback('Pasted from clipboard');
          return;
        }
      } catch (e) {
        // Browser denied permission; fall back to friendly notice below.
      }
    }
    showBriefFeedback('Type or press Ctrl+V (Android paste adds in Phase 6)');
  }

  function handleCopyText() {
    const cleanText = draftText.trim();
    if (!cleanText) {
      showBriefFeedback('Nothing to copy');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(cleanText).catch(() => {});
    }
    showBriefFeedback('Copied text');
  }

  function handleClearText() {
    setDraftText('');
    dispatch(clearClipboard());
    showBriefFeedback('Cleared');
  }

  function handleClearImage() {
    dispatch(setClipboardImage({ imageUri: null, source: null }));
  }

  return (
    <View style={styles.screen}>
      <Header
        title="Clipboard"
        subtitle="Sync text & screenshots"
        rightElement={<StatusBadge status={badgeStatus} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Text Sync Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Shared Text</Text>
            {sourceLabel ? <Text style={styles.sourceTag}>{sourceLabel}</Text> : null}
          </View>

          <TextInput
            nativeID="clipboard-text-input"
            style={styles.textInput}
            multiline
            value={draftText}
            onChangeText={setDraftText}
            placeholder="Paste a link, code, or note..."
            placeholderTextColor={Colors.textMuted}
            textAlignVertical="top"
          />

          {/* Compact 1-row toolbar: Paste, Copy, Clear */}
          <View style={styles.toolbarRow}>
            <Pressable
              onPress={handlePasteText}
              style={({ pressed }) => [styles.toolChip, pressed && styles.pressed]}
            >
              <Ionicons name="clipboard-outline" size={15} color={Colors.textDark} />
              <Text style={styles.toolChipText}>Paste</Text>
            </Pressable>

            <Pressable
              onPress={handleCopyText}
              style={({ pressed }) => [styles.toolChip, pressed && styles.pressed]}
            >
              <Ionicons name="copy-outline" size={15} color={Colors.textDark} />
              <Text style={styles.toolChipText}>Copy</Text>
            </Pressable>

            <Pressable
              onPress={handleClearText}
              style={({ pressed }) => [styles.toolChip, pressed && styles.pressed]}
            >
              <Ionicons name="trash-outline" size={15} color={Colors.textMuted} />
              <Text style={[styles.toolChipText, styles.clearText]}>Clear</Text>
            </Pressable>
          </View>

          <PrimaryButton
            title="Send Text"
            onPress={handleSendText}
            fullWidth
            style={styles.sendButton}
          />

          {feedback ? <Text style={styles.feedbackText}>{feedback}</Text> : null}
        </View>

        {/* Image Clipboard Card */}
        <View style={styles.cardSpacing}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Clipboard Image</Text>
            </View>

            {clipboard.imageUri ? (
              <View>
                <Image
                  source={{ uri: clipboard.imageUri }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
                <SecondaryButton
                  title="Clear Image"
                  onPress={handleClearImage}
                  fullWidth
                  style={styles.clearImageButton}
                />
              </View>
            ) : (
              <View style={styles.emptyImageBox}>
                <Ionicons name="image-outline" size={24} color={Colors.textMuted} />
                <Text style={styles.emptyImageTitle}>No screenshot synced</Text>
                <Text style={styles.emptyImageText}>
                  Press Ctrl+V on your laptop browser to send a screenshot
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Recent Text Clips */}
        {clipboard.history.length > 0 ? (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Recent clips</Text>
            <View style={styles.historyListCard}>
              {clipboard.history.map((entry, index) => {
                const isLast = index === clipboard.history.length - 1;
                return (
                  <View key={entry.id}>
                    <Pressable
                      onPress={() => setDraftText(entry.text)}
                      style={({ pressed }) => [
                        styles.historyItem,
                        pressed && styles.historyItemPressed,
                      ]}
                    >
                      <Text style={styles.historyText} numberOfLines={2}>
                        {entry.text}
                      </Text>
                    </Pressable>
                    {!isLast ? <View style={styles.divider} /> : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}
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
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.card,
  },
  cardSpacing: {
    marginTop: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
  },
  sourceTag: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
    color: Colors.primary,
    backgroundColor: Colors.primaryLight,
    paddingVertical: 4,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.pill,
  },
  textInput: {
    minHeight: 112,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    fontSize: Typography.size.base,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textDark,
  },
  toolbarRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  toolChip: {
    flex: 1,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.xs,
  },
  toolChipText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.medium,
    color: Colors.textDark,
  },
  clearText: {
    color: Colors.textMuted,
  },
  pressed: {
    opacity: 0.7,
  },
  sendButton: {
    marginTop: Spacing.sm,
  },
  feedbackText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.medium,
    color: Colors.success,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.bgInput,
  },
  clearImageButton: {
    marginTop: Spacing.sm,
  },
  emptyImageBox: {
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
  },
  emptyImageTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
    marginTop: Spacing.xs,
  },
  emptyImageText: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
  historySection: {
    marginTop: Spacing.lg,
  },
  historyTitle: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
    marginLeft: 2,
  },
  historyListCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.subtle,
  },
  historyItem: {
    padding: Spacing.sm,
  },
  historyItemPressed: {
    backgroundColor: Colors.bgInput,
  },
  historyText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.sm,
    color: Colors.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.sm,
  },
});
