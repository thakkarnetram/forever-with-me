import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {DefaultTheme, NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Button, Link} from '../components/ui';
import {AlbumProvider, useAlbum} from '../context/AlbumContext';
import {AuthProvider, useAuth} from '../context/AuthContext';
import AlbumScreen from '../screens/album/AlbumScreen';
import MemoryFormScreen from '../screens/album/MemoryFormScreen';
import CodeScreen from '../screens/auth/CodeScreen';
import EmailScreen from '../screens/auth/EmailScreen';
import CalmScreen from '../screens/calm/CalmScreen';
import HomeScreen from '../screens/home/HomeScreen';
import LetterScreen from '../screens/letters/LetterScreen';
import LettersScreen from '../screens/letters/LettersScreen';
import PersonFormScreen from '../screens/person/PersonFormScreen';
import SayingFormScreen from '../screens/sayings/SayingFormScreen';
import SayingsScreen from '../screens/sayings/SayingsScreen';
import IntroScreen from '../screens/welcome/IntroScreen';
import PrivacyScreen from '../screens/welcome/PrivacyScreen';
import WelcomeScreen from '../screens/welcome/WelcomeScreen';
import BookScreen from '../screens/you/BookScreen';
import CopyScreen from '../screens/you/CopyScreen';
import DeleteAccountScreen from '../screens/you/DeleteAccountScreen';
import YouScreen from '../screens/you/YouScreen';
import {colors, type} from '../theme/theme';
import TabBar from './TabBar';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.paper,
    primary: colors.blue,
  },
};
const plain = {headerShown: false};

const renderTabBar = props => <TabBar {...props} />;

// Covers the splash picture, so it can't show through while pages change.
const onPaper = ({children}) => <View style={styles.paper}>{children}</View>;

const Tabs = () => (
  <Tab.Navigator tabBar={renderTabBar} screenOptions={plain}>
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Sayings" component={SayingsScreen} />
    <Tab.Screen name="Album" component={AlbumScreen} />
    <Tab.Screen name="Letters" component={LettersScreen} />
    <Tab.Screen name="Calm" component={CalmScreen} />
  </Tab.Navigator>
);

const Opening = () => {
  const {store} = useAlbum();
  const {signOut} = useAuth();
  const stuck = store.syncState === 'offline';
  return (
    <View style={styles.center}>
      {stuck ? (
        <>
          <Text style={[type.heading, styles.text]}>
            We can’t reach your album right now
          </Text>
          <Text style={[type.body, styles.text]}>
            Please check your internet and try again.
          </Text>
          <Button
            label="Try again"
            onPress={() => store.sync()}
            style={styles.button}
          />
          <Link label="Sign out" onPress={signOut} />
        </>
      ) : (
        <>
          <ActivityIndicator color={colors.blue} />
          <Text style={[type.body, styles.text]}>Opening your album…</Text>
        </>
      )}
    </View>
  );
};

const SignedIn = () => {
  const {store, people} = useAlbum();
  if (!store.loaded) {
    return null; // the splash picture is still showing behind
  }
  // On a new phone, look for an existing album before asking who it's for.
  if (!people.length && !store.meta.cursor) {
    return <Opening />;
  }
  return (
    <Stack.Navigator layout={onPaper} screenOptions={plain}>
      {people.length ? (
        <Stack.Screen name="Tabs" component={Tabs} />
      ) : (
        <Stack.Screen name="FirstPerson" component={PersonFormScreen} />
      )}
      <Stack.Screen name="PersonForm" component={PersonFormScreen} />
      <Stack.Screen name="SayingForm" component={SayingFormScreen} />
      <Stack.Screen name="MemoryForm" component={MemoryFormScreen} />
      <Stack.Screen name="Letter" component={LetterScreen} />
      <Stack.Screen name="You" component={YouScreen} />
      <Stack.Screen name="Book" component={BookScreen} />
      <Stack.Screen name="Copy" component={CopyScreen} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
      <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
    </Stack.Navigator>
  );
};

const SignedOut = () => (
  <Stack.Navigator layout={onPaper} screenOptions={plain}>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Intro" component={IntroScreen} />
    <Stack.Screen name="Privacy" component={PrivacyScreen} />
    <Stack.Screen name="Email" component={EmailScreen} />
    <Stack.Screen name="Code" component={CodeScreen} />
  </Stack.Navigator>
);

const Router = () => {
  const {status, user} = useAuth();
  if (status === 'loading') {
    return null; // the splash picture is still showing behind
  }
  if (status === 'signedOut') {
    return <SignedOut />;
  }
  return (
    <AlbumProvider key={user.id}>
      <SignedIn />
    </AlbumProvider>
  );
};

const RootRouter = () => (
  <AuthProvider>
    <NavigationContainer theme={theme}>
      <Router />
    </NavigationContainer>
  </AuthProvider>
);

const styles = StyleSheet.create({
  paper: {flex: 1, backgroundColor: colors.paper},
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 30,
    backgroundColor: colors.paper,
  },
  text: {textAlign: 'center'},
  button: {width: 180, marginVertical: 8},
});

export default RootRouter;
