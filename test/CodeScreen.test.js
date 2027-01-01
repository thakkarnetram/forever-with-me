import AsyncStorage from '@react-native-async-storage/async-storage';
import {fireEvent, screen} from '@testing-library/react-native';
import CodeScreen from '../src/screens/auth/CodeScreen';
import {openScreen, settle} from './support/screen';
import {session} from './support/server';

const open = resendAfter =>
  openScreen(CodeScreen, {params: {email: 'anna@example.com', resendAfter}});
const input = () => screen.getByLabelText('6-digit code');
const type = async code => {
  await fireEvent.changeText(input(), code);
  await settle();
};

test('signs in as soon as the sixth digit is typed', async () => {
  const {server} = await open();
  await type('12345');
  expect(server.calls).toEqual([]);
  await type('123456');
  expect(server.sent('POST /verify-otp')[0].body).toEqual({
    email: 'anna@example.com',
    code: '123456',
  });
  expect(JSON.parse(await AsyncStorage.getItem('session'))).toEqual(session);
});

test('hides most of the email', async () => {
  await open();
  screen.getByText('Sent to an•••@example.com.');
});

test('a wrong code is explained and cleared', async () => {
  const {server} = await open();
  server.reply('POST /verify-otp', 400, {message: 'That code doesn’t match.'});
  await type('123456');
  screen.getByText('That code doesn’t match.');
  expect(input()).toHaveProp('value', '');
  expect(await AsyncStorage.getItem('session')).toBeNull();
});

test('with no internet the digits stay, ready to try again', async () => {
  const {server} = await open();
  server.online = false;
  await type('123456');
  expect(input()).toHaveProp('value', '123456');
  server.online = true;
  await fireEvent.press(screen.getByRole('button', {name: 'Try again'}));
  await settle();
  expect(await AsyncStorage.getItem('session')).not.toBeNull();
});

test('a new code can only be asked for after the wait', async () => {
  await open(45);
  expect(screen.queryByText('Send a new code')).toBeNull();
  await screen.unmount();

  const {server} = await open(0);
  await fireEvent.press(screen.getByRole('button', {name: 'Send a new code'}));
  await settle();
  expect(server.sent('POST /start-auth')).toHaveLength(1);
  expect(screen.queryByText('Send a new code')).toBeNull();
});
