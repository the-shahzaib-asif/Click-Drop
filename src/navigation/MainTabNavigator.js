import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import TransferScreen from '../screens/TransferScreen/TransferScreen';
import ClipboardScreen from '../screens/ClipboardScreen/ClipboardScreen';
import SessionHistoryScreen from '../screens/SessionHistoryScreen/SessionHistoryScreen';
import { BorderRadius, Colors, Spacing, Typography } from '../theme';

const Tab = createBottomTabNavigator();

// Return a clear Ionicon name for each bottom tab using simple if checks.
function getTabIconName(routeName, focused) {
  if (routeName === 'Transfer') {
    return focused ? 'swap-horizontal' : 'swap-horizontal-outline';
  }
  if (routeName === 'Clipboard') {
    return focused ? 'clipboard' : 'clipboard-outline';
  }
  return focused ? 'time' : 'time-outline';
}

export default function MainTabNavigator() {
  const insets = useSafeAreaInsets();
  const bottomPadding = insets.bottom > 0 ? insets.bottom : Spacing.xs;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarItemStyle: {
          paddingVertical: 4,
        },
        tabBarLabelStyle: {
          fontSize: Typography.size.sm,
          lineHeight: Typography.lineHeight.sm,
          fontWeight: Typography.weight.semi,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: Colors.bgCard,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: bottomPadding,
          height: 70 + bottomPadding,
        },
        tabBarIcon: ({ color, focused }) => {
          const iconName = getTabIconName(route.name, focused);
          return (
            <View style={[styles.iconPill, focused && styles.iconPillActive]}>
              <Ionicons name={iconName} size={20} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen
        name="Transfer"
        component={TransferScreen}
        options={{ tabBarLabel: 'Transfer' }}
      />
      <Tab.Screen
        name="Clipboard"
        component={ClipboardScreen}
        options={{ tabBarLabel: 'Clipboard' }}
      />
      <Tab.Screen
        name="SessionHistory"
        component={SessionHistoryScreen}
        options={{ tabBarLabel: 'History' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 56,
    height: 30,
    borderRadius: BorderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: Colors.primaryLight,
  },
});
