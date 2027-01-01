import {fireEvent, screen} from '@testing-library/react-native';
import IntroScreen from '../src/screens/welcome/IntroScreen';
import PrivacyScreen from '../src/screens/welcome/PrivacyScreen';
import WelcomeScreen from '../src/screens/welcome/WelcomeScreen';
import {openScreen} from './support/screen';

const press = name => fireEvent.press(screen.getByRole('button', {name}));

test('welcome leads to the introduction, or straight to sign in', async () => {
  const {navigation} = await openScreen(WelcomeScreen);
  await press('Begin');
  expect(navigation.navigate).toHaveBeenLastCalledWith('Intro');
  await press('I already have an account');
  expect(navigation.navigate).toHaveBeenLastCalledWith('Email');
});

test('the introduction has three pages, then the privacy letter', async () => {
  const {navigation} = await openScreen(IntroScreen);
  await press('Next');
  await press('Next');
  screen.getByLabelText('Page 3 of 3');
  expect(navigation.navigate).not.toHaveBeenCalled();
  await press('Next');
  expect(navigation.navigate).toHaveBeenCalledWith('Privacy');
});

test('the privacy letter only leads to sign-up the first time', async () => {
  const {navigation} = await openScreen(PrivacyScreen);
  await press('Continue');
  expect(navigation.navigate).toHaveBeenCalledWith('Email');
  await screen.unmount();
  await openScreen(PrivacyScreen, {params: {again: true}});
  expect(screen.queryByText('Continue')).toBeNull();
});
