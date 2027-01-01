import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme';

// Animated radar rings for the hero card on ConnectScreen
export default function PulseHero({
  icon = 'laptop-outline',
  active = false,
  compact = false,
  color = Colors.textWhite,
}) {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      pulseAnim.setValue(0);
      return;
    }

    // Repeat smooth scale + fade animation while server waits for a laptop
    const loop = Animated.loop(
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 1800,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulseAnim]);

  const ringScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1.55],
  });

  const ringOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.45, 0.15, 0],
  });

  return (
    <View style={[styles.wrapper, compact && styles.wrapperCompact]}>
      {active ? (
        <Animated.View
          style={[
            styles.pulseRing,
            compact && styles.pulseRingCompact,
            {
              transform: [{ scale: ringScale }],
              opacity: ringOpacity,
            },
          ]}
        />
      ) : null}

      <View style={[styles.outerCircle, compact && styles.outerCircleCompact]}>
        <View style={[styles.innerCircle, compact && styles.innerCircleCompact]}>
          <Ionicons name={icon} size={compact ? 22 : 30} color={color} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  outerCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrapperCompact: {
    width: 76,
    height: 76,
  },
  pulseRingCompact: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  outerCircleCompact: {
    width: 62,
    height: 62,
    borderRadius: 31,
  },
  innerCircleCompact: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
});
