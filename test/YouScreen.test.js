import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {fireEvent, screen} from '@testing-library/react-native';
import YouScreen from '../src/screens/you/YouScreen';
import {createServer} from './support/server';
import {answerAlert, kamla, openScreen, settle} from './support/screen';

const signOut = async () => {
  await fireEvent.press(screen.getByRole('button', {name: 'Sign out'}));
  await settle();
};

beforeEach(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

test('signing out clears this phone and ends the session', async () => {
  const {server} = await openScreen(YouScreen, {album: {people: [kamla]}});
  screen.getByText('Everything is encrypted');
  await signOut();
  expect(Alert.alert.mock.calls.at(-1)[0]).toBe('Sign out?');
  await answerAlert('Sign out');
  expect(await AsyncStorage.getAllKeys()).toEqual([]);
  expect(server.sent('POST /logout')[0].body).toEqual({refreshToken: 'r'});
});

test('warns before losing changes that only exist on this phone', async () => {
  const server = createServer();
  server.online = false;
  await openScreen(YouScreen, {
    server,
    album: {people: [{...kamla, dirty: true}]},
  });
  screen.getByText('1 change waiting to sync');
  await signOut();
  expect(Alert.alert.mock.calls.at(-1)[0]).toBe('Not everything is synced');
  await answerAlert('Stay');
  expect(await AsyncStorage.getAllKeys()).toContain('album:u1:lovedOnes:p1');
});
