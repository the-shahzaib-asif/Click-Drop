import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import TransferScreen from '../screens/TransferScreen/TransferScreen';
import ClipboardScreen from '../screens/ClipboardScreen/ClipboardScreen';
import SessionHistoryScreen from '../screens/SessionHistoryScreen/SessionHistoryScreen';
import { Colors, Spacing, Typography } from '../theme';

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
        tabBarLabelStyle: {
          fontSize: Typography.size.sm,
          fontWeight: Typography.weight.semi,
        },
        tabBarStyle: {
          backgroundColor: Colors.bgCard,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          paddingTop: Spacing.xs,
          paddingBottom: bottomPadding,
          height: 58 + bottomPadding,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconName = getTabIconName(route.name, focused);
          return <Ionicons name={iconName} size={size} color={color} />;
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
