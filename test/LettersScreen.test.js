import {fireEvent, screen} from '@testing-library/react-native';
import LettersScreen from '../src/screens/letters/LettersScreen';
import {kamla, openScreen} from './support/screen';

const letter = (id, text, lovedOneId) => ({
  id,
  text,
  lovedOneId,
  createdAt: '2024-11-14T10:00:00.000Z',
});

test('keeps letters to them apart from letters to myself', async () => {
  const {navigation} = await openScreen(LettersScreen, {
    album: {
      people: [kamla],
      letters: [
        letter('l1', 'Dear Kamla,\n\nI made your dal', 'p1'),
        letter('l2', 'Today was hard'),
      ],
    },
  });
  expect(screen.getByText('Thursday 14 November 2024')).toBeTruthy();
  expect(screen.getByText('I made your dal')).toBeTruthy();
  expect(screen.queryByText('Today was hard')).toBeNull();

  await fireEvent.press(screen.getByRole('button', {name: 'To myself'}));
  expect(screen.getByText('Today was hard')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', {name: 'Write'}));
  expect(navigation.navigate).toHaveBeenCalledWith('Letter', {
    personId: undefined,
    id: undefined,
  });
});
