import React from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ConnectScreen from '../screens/ConnectScreen/ConnectScreen';
import HowItWorksScreen from '../screens/HowItWorksScreen/HowItWorksScreen';
import MainTabNavigator from './MainTabNavigator';

const Stack = createNativeStackNavigator();

// Shared ref so localServer events can switch screens when a laptop pairs
export const navigationRef = createNavigationContainerRef();

export default function AppNavigator() {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName="Connect"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Connect" component={ConnectScreen} />
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen name="HowItWorks" component={HowItWorksScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
