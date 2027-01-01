import {fireEvent, screen} from '@testing-library/react-native';
import AlbumScreen from '../src/screens/album/AlbumScreen';
import {kamla, openScreen} from './support/screen';

const memory = (id, more) => ({
  id,
  lovedOneId: 'p1',
  createdAt: `2025-01-0${id.at(-1)}T00:00:00.000Z`,
  ...more,
});

test('shows memories by year, newest first, undated ones last', async () => {
  const {navigation} = await openScreen(AlbumScreen, {
    album: {
      people: [kamla],
      photos: ['ph1'],
      memories: [
        memory('m1', {text: 'Samosas', date: '1999'}),
        memory('m2', {text: 'Diwali', date: '2019-10', photoId: 'ph1'}),
        memory('m3', {text: 'Her songs'}),
      ],
    },
  });
  expect(
    screen.getAllByRole('header').map(h => h.props.children),
  ).toEqual(['Kamla’s album', '2019', '1999', 'Some time']);
  await fireEvent.press(
    screen.getByRole('button', {name: 'Photo, Diwali, Oct 2019'}),
  );
  expect(navigation.navigate).toHaveBeenCalledWith('MemoryForm', {
    personId: 'p1',
    id: 'm2',
  });
});

test('an empty album invites the first page', async () => {
  const {navigation} = await openScreen(AlbumScreen, {album: {people: [kamla]}});
  await fireEvent.press(screen.getByRole('button', {name: 'Add to the album'}));
  expect(navigation.navigate).toHaveBeenCalledWith('MemoryForm', {
    personId: 'p1',
    id: undefined,
  });
});
