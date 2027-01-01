import AsyncStorage from '@react-native-async-storage/async-storage';
import {fireEvent, screen} from '@testing-library/react-native';
import DeleteAccountScreen from '../src/screens/you/DeleteAccountScreen';
import {kamla, openScreen, settle} from './support/screen';

const confirm = async word => {
  await fireEvent.changeText(
    screen.getByLabelText('Type DELETE to confirm'),
    word,
  );
  await fireEvent.press(
    screen.getByRole('button', {name: 'Delete everything'}),
  );
  await settle();
};

test('deletes the account and clears the phone, once the word is typed', async () => {
  const {server} = await openScreen(DeleteAccountScreen, {
    album: {people: [kamla]},
  });
  await confirm('DELET');
  expect(server.sent('DELETE')).toEqual([]);
  await confirm('delete');
  expect(server.sent('DELETE /account')).toHaveLength(1);
  expect(await AsyncStorage.getAllKeys()).toEqual([]);
});

test('if the server cannot delete it, everything stays on the phone', async () => {
  const {server} = await openScreen(DeleteAccountScreen, {
    album: {people: [kamla]},
  });
  server.online = false;
  await confirm('DELETE');
  screen.getByText(/^Nothing was deleted\./);
  expect(await AsyncStorage.getAllKeys()).toEqual(
    expect.arrayContaining(['session', 'album:u1:lovedOnes:p1']),
  );
});
