import {Animated, Linking} from 'react-native';
import {fireEvent, screen} from '@testing-library/react-native';
import CalmScreen from '../src/screens/calm/CalmScreen';
import {kamla, openScreen, saying, settle} from './support/screen';

// An endless animation would keep the test waiting for it to settle.
const breathing = {start: jest.fn(), stop: jest.fn()};
beforeEach(() => {
  jest.spyOn(Animated, 'loop').mockReturnValue(breathing);
});

test('shows something they used to say, and real people to call', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  await openScreen(CalmScreen, {
    album: {people: [kamla], sayings: [saying('s1', 'Call me.')]},
  });
  expect(screen.getByText('Kamla used to say')).toBeTruthy();
  expect(screen.getByText('Call me.')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', {name: 'Talk to someone'}));
  await fireEvent.press(screen.getByRole('button', {name: /Samaritans/}));
  expect(openURL).toHaveBeenCalledWith('tel:116123');
});

test('without a phone app, it still gives the number', async () => {
  jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no app'));
  await openScreen(CalmScreen, {album: {people: [kamla]}});
  await fireEvent.press(screen.getByRole('button', {name: 'Talk to someone'}));
  await fireEvent.press(screen.getByRole('button', {name: /Tele-MANAS/}));
  await settle();
  expect(screen.getByText(/The number is 14416/)).toBeTruthy();
});
