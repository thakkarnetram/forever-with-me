import React from 'react';
import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {files} from '@dr.pogodin/react-native-fs';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import {launchImageLibrary} from 'react-native-image-picker';
import {act, render, waitFor} from '@testing-library/react-native';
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

// Records in `photos` have their picture on the phone already.
export const savePhone = async ({
  people = [],
  sayings = [],
  memories = [],
  letters = [],
  photos = [],
}) => {
  photos.forEach(id => files.set(`/documents/photos/u1/${id}.jpg`, id));
  await AsyncStorage.setItem('session', JSON.stringify(session));
  for (const [kind, records] of Object.entries({
    lovedOnes: people,
    sayings,
    memories,
    letters,
  })) {
    for (const record of records) {
      await AsyncStorage.setItem(
        `album:u1:${kind}:${record.id}`,
        JSON.stringify(record),
      );
    }
  }
};

// The next photo chosen from the gallery.
export const choosePhoto = () => {
  launchImageLibrary.mockResolvedValueOnce({
    assets: [{uri: 'file:///cache/original.jpg'}],
  });
  ImageResizer.createResizedImage.mockImplementationOnce(async () => {
    files.set('/cache/small.jpg', 'SMALL');
    return {path: '/cache/small.jpg', size: 1000};
  });
};

export const settle = () =>
  act(() => new Promise(resolve => setTimeout(resolve, 50)));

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
  files.clear();
  if (album) {
    await savePhone(album);
  }
  const listeners = [];
  const navigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    popTo: jest.fn(),
    popToTop: jest.fn(),
    setParams: jest.fn(),
    dispatch: jest.fn(),
    canGoBack: () => !first,
    addListener: (name, listener) => {
      const entry = {name, listener};
      listeners.push(entry);
      return () => listeners.splice(listeners.indexOf(entry), 1);
    },
  };
  // A busy computer can take a while to open the album.
  let shown = false;
  const Shown = () => {
    shown = true;
    return null;
  };
  await render(
    <AuthProvider>
      <Ready signedIn={!!album}>
        <Screen navigation={navigation} route={{params}} />
        <Shown />
      </Ready>
    </AuthProvider>,
  );
  await waitFor(() => expect(shown).toBe(true), {timeout: 10000});
  await settle();
  // What React Navigation does when the user tries to leave the screen.
  const tryToLeave = () => {
    const event = {preventDefault: jest.fn(), data: {action: 'GO_BACK'}};
    listeners
      .filter(({name}) => name === 'beforeRemove')
      .forEach(({listener}) => listener(event));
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
