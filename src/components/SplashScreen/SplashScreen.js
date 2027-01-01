import React, { useEffect, useRef } from 'react';
import { Animated, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

const useNative = Platform.OS !== 'web';

// Brief branded splash overlay shown on launch so the app opens cleanly on every Android version
export default function SplashScreen({ onFinish }) {
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.88)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate logo in immediately, hold briefly, then fade the overlay out
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: useNative,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 320,
        useNativeDriver: useNative,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 280,
        useNativeDriver: useNative,
      }).start(() => {
        if (onFinish) onFinish();
      });
    }, 1150);

    return () => clearTimeout(timer);
  }, [contentOpacity, onFinish, opacity, scale]);

  return (
    <Animated.View style={[styles.overlay, { opacity }]} pointerEvents="none">
      <LinearGradient
        colors={[Colors.heroStart, Colors.heroMid, Colors.heroEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <Animated.View
          style={[
            styles.centerBox,
            { opacity: contentOpacity, transform: [{ scale }] },
          ]}
        >
          <View style={styles.logoFrame}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logo}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.title}>Click &amp; Drop</Text>
          <Text style={styles.tagline}>Click it. Drop it. Done.</Text>
        </Animated.View>

        <View style={styles.footer}>
          <View style={styles.dot} />
          <Text style={styles.footerText}>Offline WiFi &amp; Hotspot Sharing</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  centerBox: {
    alignItems: 'center',
  },
  logoFrame: {
    width: 104,
    height: 104,
    borderRadius: BorderRadius.xl + 4,
    backgroundColor: Colors.bgCard,
    padding: 4,
    marginBottom: Spacing.lg,
    ...Shadows.hero,
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: BorderRadius.xl,
  },
  title: {
    fontSize: 32,
    fontWeight: Typography.weight.bold,
    color: Colors.textWhite,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: Typography.size.base,
    fontWeight: Typography.weight.medium,
    color: 'rgba(255,255,255,0.88)',
    marginTop: Spacing.xxs + 2,
  },
  footer: {
    position: 'absolute',
    bottom: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.pill,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4ADE80',
  },
  footerText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semi,
    color: Colors.textWhite,
  },
});
