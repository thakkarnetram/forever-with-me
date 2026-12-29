import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import RootRouter from './src/navigation/RootRouter';

const App = () => (
  <SafeAreaProvider>
    <StatusBar barStyle="dark-content" />
    <RootRouter />
  </SafeAreaProvider>
);

export default App;
