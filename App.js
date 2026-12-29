import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import RootRouter from './src/navigation/RootRouter';
import {colors} from './src/theme/theme';

const App = () => (
  <SafeAreaProvider>
    <StatusBar barStyle="dark-content" backgroundColor={colors.paper} />
    <RootRouter />
  </SafeAreaProvider>
);

export default App;
