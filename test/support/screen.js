import React from 'react';
import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {act, render} from '@testing-library/react-native';
import {AlbumProvider, useAlbum} from '../../src/context/AlbumContext';
import {AuthProvider, useAuth} from '../../src/context/AuthContext';
import {createServer, session} from './server';

export const kamla = {
  id: 'p1',
  name: 'Kamla',
  relationship: 'grandmother',
  createdAt: '2025-01-01T00:00:00.000Z',
};
export const arjun = {
  id: 'p2',
  name: 'Arjun',
  createdAt: '2025-01-02T00:00:00.000Z',
};
export const saying = (id, text, more) => ({
  id,
  text,
  lovedOneId: 'p1',
  createdAt: `2025-01-01T00:00:0${id.at(-1)}.000Z`,
  ...more,
});

export const savePhone = async ({people = [], sayings = []}) => {
  await AsyncStorage.setItem('session', JSON.stringify(session));
  for (const [kind, records] of Object.entries({lovedOnes: people, sayings})) {
    for (const record of records) {
      await AsyncStorage.setItem(
        `album:u1:${kind}:${record.id}`,
        JSON.stringify(record),
      );
    }
  }
};

export const settle = () =>
  act(() => new Promise(resolve => setTimeout(resolve, 20)));

// Like the real app, waits for the album before showing a screen that uses it.
const Loaded = ({children}) => (useAlbum().store.loaded ? children : null);
const Ready = ({signedIn, children}) => {
  const {status} = useAuth();
  if (status === 'loading' || (signedIn && status !== 'signedIn')) {
    return null;
  }
  return signedIn ? (
    <AlbumProvider>
      <Loaded>{children}</Loaded>
    </AlbumProvider>
  ) : (
    children
  );
};

// Shows one screen with the app's real sign-in and album code around it. Only
// the server and the navigation are stand-ins.
export const openScreen = async (
  Screen,
  {params, album, server = createServer(), first = false} = {},
) => {
  await AsyncStorage.clear();
  if (album) {
    await savePhone(album);
  }
  const leaving = [];
  const navigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    popTo: jest.fn(),
    popToTop: jest.fn(),
    setParams: jest.fn(),
    dispatch: jest.fn(),
    canGoBack: () => !first,
    addListener: (name, listener) => {
      leaving.push(listener);
      return () => leaving.splice(leaving.indexOf(listener), 1);
    },
  };
  await render(
    <AuthProvider>
      <Ready signedIn={!!album}>
        <Screen navigation={navigation} route={{params}} />
      </Ready>
    </AuthProvider>,
  );
  await settle();
  // What React Navigation does when the user tries to leave the screen.
  const tryToLeave = () => {
    const event = {preventDefault: jest.fn(), data: {action: 'GO_BACK'}};
    leaving.forEach(listener => listener(event));
    return event;
  };
  return {navigation, server, tryToLeave};
};

// Presses a button in the last system alert.
export const answerAlert = async label => {
  const [, , buttons] = Alert.alert.mock.calls.at(-1);
  await act(async () => buttons.find(b => b.text === label).onPress?.());
  await settle();
};
