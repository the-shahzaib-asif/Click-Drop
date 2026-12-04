import React, { useEffect, useState } from 'react';
import {
  Alert,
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

  // Local text box state stays synced whenever Redux clipboard.text updates.
  const [draftText, setDraftText] = useState(clipboard.text);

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

  function handleSendText() {
    const cleanText = draftText.trim();
    if (!cleanText) {
      Alert.alert('Empty Text', 'Please type or paste some text before sending.');
      return;
    }

    // TODO (Phase 6): Also send this text over WebSocket to the connected laptop.
    dispatch(
      setClipboardText({
        text: cleanText,
        source: CLIPBOARD_SOURCE.PHONE,
      })
    );
    Alert.alert('Text Saved', 'Saved to synced clipboard (live WebSocket sends in Phase 6).');
  }

  function handlePasteText() {
    // TODO (Phase 6): Read real Android clipboard using expo-clipboard.
    Alert.alert(
      'Paste from Phone',
      'Reading your Android clipboard automatically will be wired in Phase 6 using expo-clipboard.'
    );
  }

  function handleCopyText() {
    if (!draftText.trim()) {
      Alert.alert('Nothing to Copy', 'The text box is currently empty.');
      return;
    }
    // TODO (Phase 6): Copy text to Android clipboard using expo-clipboard.
    Alert.alert('Copy', 'Copying directly to Android clipboard will be wired in Phase 6.');
  }

  function handleClearText() {
    setDraftText('');
    dispatch(clearClipboard());
  }

  function handleClearImage() {
    dispatch(setClipboardImage({ imageUri: null, source: null }));
  }

  return (
    <View style={styles.screen}>
      <Header title="Clipboard Sync" subtitle="Share text and screenshots quickly">
        <StatusBadge status={badgeStatus} />
      </Header>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Text Clipboard Card */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.titleLeft}>
              <Ionicons name="clipboard-outline" size={20} color={Colors.primary} />
              <Text style={styles.cardTitle}>Shared Text</Text>
            </View>
            {sourceLabel ? <Text style={styles.sourceTag}>{sourceLabel}</Text> : null}
          </View>

          <TextInput
            style={styles.textInput}
            multiline
            value={draftText}
            onChangeText={setDraftText}
            placeholder="Type or paste a link, note, or code here..."
            placeholderTextColor={Colors.textMuted}
            textAlignVertical="top"
          />

          <View style={styles.buttonRow}>
            <PrimaryButton
              title="Send"
              onPress={handleSendText}
              style={styles.halfButton}
            />
            <SecondaryButton
              title="Paste"
              onPress={handlePasteText}
              style={styles.halfButton}
            />
          </View>

          <View style={styles.buttonRow}>
            <SecondaryButton
              title="Copy"
              onPress={handleCopyText}
              style={styles.halfButton}
            />
            <SecondaryButton
              title="Clear"
              onPress={handleClearText}
              style={styles.halfButton}
            />
          </View>
        </View>

        {/* Image Clipboard Card */}
        <View style={styles.cardSpacing}>
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <View style={styles.titleLeft}>
                <Ionicons name="image-outline" size={20} color={Colors.primary} />
                <Text style={styles.cardTitle}>Clipboard Image</Text>
              </View>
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
                <Ionicons name="image-outline" size={28} color={Colors.textMuted} />
                <Text style={styles.emptyImageText}>
                  No image synced yet. Press Ctrl+V with a screenshot on your laptop
                  browser to see it here.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Recent Synced Text History */}
        {clipboard.history.length > 0 ? (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Recent Clips (Tap to Reuse)</Text>
            {clipboard.history.map((entry) => (
              <Pressable
                key={entry.id}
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
            ))}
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
  cardSpacing: {
    marginTop: Spacing.md,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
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
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.pill,
  },
  textInput: {
    minHeight: 120,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    fontSize: Typography.size.base,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  halfButton: {
    flex: 1,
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
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  emptyImageText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  historySection: {
    marginTop: Spacing.lg,
  },
  historyTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.bold,
    color: Colors.textDark,
    marginBottom: Spacing.xs,
  },
  historyItem: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  historyItemPressed: {
    backgroundColor: Colors.bgInput,
  },
  historyText: {
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.sm,
    color: Colors.textDark,
  },
});
