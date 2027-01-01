import {fireEvent, screen} from '@testing-library/react-native';
import EmailScreen from '../src/screens/auth/EmailScreen';
import {openScreen, settle} from './support/screen';

const send = async email => {
  await fireEvent.changeText(screen.getByLabelText('Email'), email);
  await fireEvent.press(screen.getByRole('button', {name: 'Send code'}));
  await settle();
};

test('sends a code and moves on to the code page', async () => {
  const {navigation, server} = await openScreen(EmailScreen);
  await send(' a@example.com ');
  expect(server.sent('POST /start-auth')[0].body).toEqual({
    email: 'a@example.com',
  });
  expect(navigation.navigate).toHaveBeenCalledWith('Code', {
    email: 'a@example.com',
    resendAfter: 45,
  });
});

test('does nothing until the email looks right', async () => {
  const {server} = await openScreen(EmailScreen);
  await send('a@example');
  expect(server.calls).toEqual([]);
});

test('says so when the code could not be sent, and stays here', async () => {
  const {navigation, server} = await openScreen(EmailScreen);
  server.reply('POST /start-auth', 429, {message: 'Please wait a little.'});
  await send('a@example.com');
  screen.getByText('Please wait a little.');
  expect(navigation.navigate).not.toHaveBeenCalled();
});
