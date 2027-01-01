import {fireEvent, screen} from '@testing-library/react-native';
import SayingsScreen from '../src/screens/sayings/SayingsScreen';
import {createServer} from './support/server';
import {kamla, openScreen, saying, settle} from './support/screen';

const sayings = [
  saying('s1', 'Eat something.', {language: 'en'}),
  saying('s2', 'ચિંતા ના કર', {language: 'gu'}),
];
const press = async name => {
  await fireEvent.press(screen.getByRole('button', {name}));
  await settle();
};

test('an empty list invites the first card', async () => {
  const {navigation} = await openScreen(SayingsScreen, {
    album: {people: [kamla]},
  });
  await press('Write a card');
  expect(navigation.navigate).toHaveBeenCalledWith('SayingForm', {
    personId: 'p1',
    id: undefined,
  });
});

test('filters by language', async () => {
  await openScreen(SayingsScreen, {album: {people: [kamla], sayings}});
  await press('ગુજરાતી');
  screen.getByText('ચિંતા ના કર');
  expect(screen.queryByText('Eat something.')).toBeNull();
  await press('All');
  screen.getByText('Eat something.');
});

test('a new card can be undone', async () => {
  const {server} = await openScreen(SayingsScreen, {
    params: {saved: {id: 's1', isNew: true, at: 1}},
    album: {people: [kamla], sayings},
  });
  screen.getByText('Saved and encrypted.');
  await press('Undo');
  expect(server.sent('DELETE /sayings/s1')).toHaveLength(1);
  expect(screen.queryByText('Eat something.')).toBeNull();
});

test('never says "encrypted" before the server has the card', async () => {
  const server = createServer();
  server.online = false;
  await openScreen(SayingsScreen, {
    server,
    params: {saved: {id: 's1', isNew: true, at: 1}},
    album: {people: [kamla], sayings: [{...sayings[0], dirty: true}]},
  });
  screen.getByText('Saved on this phone. It will sync when you’re online.');
  expect(screen.queryByText('Saved and encrypted.')).toBeNull();
});
