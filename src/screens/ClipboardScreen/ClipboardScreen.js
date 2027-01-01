import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import {
  Header,
  PrimaryButton,
  SectionCard,
  StatusBadge,
} from '../../components';
import {
  CLIPBOARD_SOURCE,
  CONNECTION_STATUS,
  SERVER_CONFIG,
} from '../../config/constants';
import { useServer } from '../../hooks/useLocalServer';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';

export default function ClipboardScreen() {
  const sessionStatus = useSelector((state) => state.session.status);
  const clipboard = useSelector((state) => state.clipboard);
  const {
    isPickingImage,
    syncLiveClipboardText,
    sendClipboardText,
    clearSharedClipboardText,
    removeSharedClipboardImage,
    removeClipItem,
    clearAllClips,
    pickAndSendClipboardImage,
    pasteFromPhoneClipboard,
    copyToPhoneClipboard,
    shareFile,
  } = useServer();

  const [draftText, setDraftText] = useState(clipboard.text);
  const debounceRef = useRef(null);
  const lastRemoteSeqRef = useRef(clipboard.remoteTextSeq);

  // Apply remote laptop updates only when remoteTextSeq changes (prevents cursor jumping)
  useEffect(() => {
    if (clipboard.remoteTextSeq !== lastRemoteSeqRef.current) {
      lastRemoteSeqRef.current = clipboard.remoteTextSeq;
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      setDraftText(clipboard.text);
    }
  }, [clipboard.remoteTextSeq, clipboard.text]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const badgeStatus = sessionStatus === CONNECTION_STATUS.CONNECTED ? 'connected' : 'waiting';
  const sourceLabel = draftText.trim()
    ? clipboard.lastSource === CLIPBOARD_SOURCE.PHONE
      ? 'From Phone'
      : clipboard.lastSource === CLIPBOARD_SOURCE.LAPTOP
      ? 'From Laptop'
      : ''
    : '';

  // Stream typed text to laptop after a short 200ms pause
  function handleChangeText(value) {
    setDraftText(value);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      if (value.length === 0) {
        clearSharedClipboardText();
      } else {
        syncLiveClipboardText(value);
      }
    }, SERVER_CONFIG.CLIPBOARD_SYNC_DEBOUNCE_MS);
  }

  async function handlePaste() {
    const text = await pasteFromPhoneClipboard();
    if (text) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      setDraftText(text);
      sendClipboardText(text);
    }
  }

  async function handleCopy() {
    await copyToPhoneClipboard(draftText.trim());
  }

  function handleSaveAndSend() {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    sendClipboardText(draftText);
  }

  function handleClear() {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setDraftText('');
    clearSharedClipboardText();
  }

  function handleShareImage() {
    if (!clipboard.imageUri) return;
    shareFile({ localUri: clipboard.imageUri, mimeType: 'image/png' });
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header
        title="Clipboard"
        subtitle="Live text & screenshot sync"
        rightElement={<StatusBadge status={badgeStatus} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Text Sync Card */}
        <SectionCard
          title="Shared Text"
          rightElement={
            <View style={styles.metaRow}>
              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Live</Text>
              </View>
              {sourceLabel ? <Text style={styles.sourcePill}>{sourceLabel}</Text> : null}
            </View>
          }
        >
          <TextInput
            nativeID="clipboard-text-input"
            style={styles.textInput}
            multiline
            value={draftText}
            onChangeText={handleChangeText}
            placeholder="Type or paste — syncs live to your laptop..."
            placeholderTextColor={Colors.textMuted}
            textAlignVertical="top"
          />

          <Text style={styles.charCount}>{draftText.length} characters</Text>

          <View style={styles.toolbarRow}>
            <Pressable
              onPress={handlePaste}
              style={({ pressed }) => [styles.toolBtn, pressed && styles.pressed]}
            >
              <Ionicons name="clipboard-outline" size={16} color={Colors.primary} />
              <Text style={styles.toolText}>Paste</Text>
            </Pressable>

            <Pressable
              onPress={handleCopy}
              style={({ pressed }) => [styles.toolBtn, pressed && styles.pressed]}
            >
              <Ionicons name="copy-outline" size={16} color={Colors.textDark} />
              <Text style={styles.toolText}>Copy</Text>
            </Pressable>

            <Pressable
              onPress={handleClear}
              style={({ pressed }) => [styles.toolBtnDanger, pressed && styles.pressed]}
            >
              <Ionicons name="trash-outline" size={16} color={Colors.danger} />
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          </View>

          <PrimaryButton
            title="Save & Send to Laptop"
            onPress={handleSaveAndSend}
            fullWidth
            style={styles.sendBtn}
          />
        </SectionCard>

        {/* Image / Screenshot Card */}
        <SectionCard
          title="Clipboard Image"
          rightElement={
            <Pressable
              onPress={pickAndSendClipboardImage}
              disabled={isPickingImage}
              style={({ pressed }) => [styles.sendImgChip, pressed && styles.pressed]}
            >
              {isPickingImage ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <Ionicons name="image-outline" size={15} color={Colors.primary} />
              )}
              <Text style={styles.sendImgText}>
                {isPickingImage ? 'Opening...' : 'Send Image'}
              </Text>
            </Pressable>
          }
        >
          {clipboard.imageUri ? (
            <View>
              <Image
                source={{ uri: clipboard.imageUri }}
                style={styles.previewImage}
                resizeMode="contain"
              />
              <View style={styles.imgActions}>
                <Pressable
                  onPress={handleShareImage}
                  style={({ pressed }) => [styles.imgBtnPrimary, pressed && styles.pressed]}
                >
                  <Ionicons name="share-outline" size={16} color={Colors.primary} />
                  <Text style={styles.imgBtnPrimaryText}>Save / Share</Text>
                </Pressable>
                <Pressable
                  onPress={removeSharedClipboardImage}
                  style={({ pressed }) => [styles.imgBtnClear, pressed && styles.pressed]}
                >
                  <Ionicons name="trash-outline" size={16} color={Colors.danger} />
                  <Text style={styles.imgBtnClearText}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.emptyImage}>
              <Ionicons name="images-outline" size={28} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No image synced yet</Text>
              <Text style={styles.emptySub}>
                Press Ctrl+V with a screenshot on your laptop, or tap Send Image above.
              </Text>
            </View>
          )}
        </SectionCard>

        {/* Recent Clips History (synced with laptop) */}
        {clipboard.history.length > 0 ? (
          <SectionCard
            title="Recent Clips"
            rightElement={
              <Pressable
                onPress={clearAllClips}
                style={({ pressed }) => [styles.clearAllBtn, pressed && styles.pressed]}
              >
                <Text style={styles.clearAllText}>Clear all</Text>
              </Pressable>
            }
          >
            {clipboard.history.map((entry, index) => {
              const isLast = index === clipboard.history.length - 1;
              const isPhone = entry.source === CLIPBOARD_SOURCE.PHONE;

              return (
                <View key={entry.id}>
                  <View style={styles.clipRow}>
                    <Pressable
                      onPress={() => {
                        setDraftText(entry.text);
                        copyToPhoneClipboard(entry.text);
                        syncLiveClipboardText(entry.text);
                      }}
                      style={({ pressed }) => [styles.clipTapArea, pressed && styles.pressed]}
                    >
                      <Text style={styles.clipText} numberOfLines={2}>
                        {entry.text}
                      </Text>
                      <Text
                        style={[
                          styles.clipTag,
                          isPhone ? styles.clipTagPhone : styles.clipTagLaptop,
                        ]}
                      >
                        {isPhone ? 'Phone' : 'Laptop'}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => removeClipItem(entry.id)}
                      style={({ pressed }) => [styles.clipRemoveBtn, pressed && styles.pressed]}
                      hitSlop={6}
                    >
                      <Ionicons name="close" size={15} color={Colors.danger} />
                    </Pressable>
                  </View>
                  {!isLast ? <View style={styles.divider} /> : null}
                </View>
              );
            })}
          </SectionCard>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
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
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.successBg,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.pill,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.successDot,
  },
  liveText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.success,
  },
  sourcePill: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
    backgroundColor: Colors.primaryLight,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.pill,
  },
  textInput: {
    minHeight: 118,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    fontSize: Typography.size.base,
    lineHeight: Typography.lineHeight.base,
    color: Colors.textDark,
  },
  charCount: {
    fontSize: Typography.size.xs,
    color: Colors.textMuted,
    marginTop: 6,
    textAlign: 'right',
  },
  toolbarRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  toolBtn: {
    flex: 1,
    height: 38,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.bgInput,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  toolBtnDanger: {
    flex: 1,
    height: 38,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  toolText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
  },
  clearText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semi,
    color: Colors.danger,
  },
  sendBtn: { marginTop: Spacing.sm },
  sendImgChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
    paddingVertical: 6,
    paddingHorizontal: Spacing.sm,
  },
  sendImgText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  previewImage: {
    width: '100%',
    height: 190,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imgActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  imgBtnPrimary: {
    flex: 1,
    height: 40,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  imgBtnPrimaryText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.primary,
  },
  imgBtnClear: {
    flex: 1,
    height: 40,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  imgBtnClearText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.danger,
  },
  emptyImage: {
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.semi,
    color: Colors.textDark,
    marginTop: Spacing.xs,
  },
  emptySub: {
    fontSize: Typography.size.xs,
    lineHeight: 17,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
  clearAllBtn: { paddingVertical: 3, paddingHorizontal: 6 },
  clearAllText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.danger,
  },
  clipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: 4,
  },
  clipTapArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  clipText: {
    flex: 1,
    fontSize: Typography.size.sm,
    lineHeight: Typography.lineHeight.sm,
    color: Colors.textDark,
  },
  clipTag: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.pill,
  },
  clipTagPhone: { backgroundColor: Colors.primaryLight, color: Colors.primary },
  clipTagLaptop: { backgroundColor: Colors.successBg, color: Colors.success },
  clipRemoveBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  pressed: { opacity: 0.72 },
});
