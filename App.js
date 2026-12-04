import React from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import { Colors } from './src/theme';

export default function App() {
  return (
    <Provider store={store}>
      <StatusBar style="light" />
      <View style={styles.root} />
    </Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bgLight,
  },
});
