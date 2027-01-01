import React, { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { SplashScreen } from './src/components';
import { ServerProvider } from './src/hooks/useLocalServer';
import AppNavigator, { navigationRef } from './src/navigation/AppNavigator';
import { store } from './src/store/store';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashFinish = useCallback(() => setShowSplash(false), []);

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <ServerProvider navigationRef={navigationRef}>
          <StatusBar style={showSplash ? 'light' : 'dark'} />
          <AppNavigator />
          {showSplash ? <SplashScreen onFinish={handleSplashFinish} /> : null}
        </ServerProvider>
      </Provider>
    </SafeAreaProvider>
  );
}
