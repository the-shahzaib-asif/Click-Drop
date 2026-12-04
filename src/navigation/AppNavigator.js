import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ConnectScreen from '../screens/ConnectScreen/ConnectScreen';
import HowItWorksScreen from '../screens/HowItWorksScreen/HowItWorksScreen';
import MainTabNavigator from './MainTabNavigator';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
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
