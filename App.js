import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { ServerProvider } from './src/hooks/useLocalServer';
import AppNavigator, { navigationRef } from './src/navigation/AppNavigator';
import { store } from './src/store/store';

export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <ServerProvider navigationRef={navigationRef}>
          <StatusBar style="dark" />
          <AppNavigator />
        </ServerProvider>
      </Provider>
    </SafeAreaProvider>
  );
}
