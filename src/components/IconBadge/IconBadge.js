import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme';

// Reusable tinted icon container used across rows, stats, and cards
export default function IconBadge({
  name,
  size = 40,
  iconSize = 20,
  color = Colors.primary,
  bgColor = Colors.primaryLight,
  radius,
  style,
}) {
  const borderRadius = radius !== undefined ? radius : size / 2;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: bgColor,
        },
        style,
      ]}
    >
      <Ionicons name={name} size={iconSize} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
