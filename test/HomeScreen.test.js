import {fireEvent, screen} from '@testing-library/react-native';
import HomeScreen from '../src/screens/home/HomeScreen';
import {arjun, kamla, openScreen, saying, settle} from './support/screen';

const press = async name => {
  await fireEvent.press(screen.getByRole('button', {name}));
  await settle();
};

test('invites the first card when nothing is saved yet', async () => {
  const {navigation} = await openScreen(HomeScreen, {album: {people: [kamla]}});
  screen.getByText(/What’s something Kamla always used to say/);
  await press('Write the first card');
  expect(navigation.navigate).toHaveBeenCalledWith('SayingForm', {
    personId: 'p1',
  });
});

test('shows only this person’s sayings, and opens the one pressed', async () => {
  const {navigation} = await openScreen(HomeScreen, {
    album: {
      people: [kamla, arjun],
      sayings: [
        saying('s1', 'Eat something.'),
        saying('s2', 'Someone else', {lovedOneId: 'p2'}),
      ],
    },
  });
  await press(/Kamla|Arjun/);
  await press(/^Kamla/);
  expect(screen.queryByText('Someone else')).toBeNull();
  await press(/Eat something/);
  expect(navigation.navigate).toHaveBeenCalledWith('SayingForm', {
    personId: 'p1',
    id: 's1',
  });
});

test('"Show another" turns to a different card', async () => {
  await openScreen(HomeScreen, {
    album: {
      people: [kamla],
      sayings: [
        saying('s1', 'One', {context: 'first card'}),
        saying('s2', 'Two', {context: 'second card'}),
      ],
    },
  });
  // The note is only on the big card, not in the list below it.
  const before = screen.getByText(/card$/).props.children;
  await press('Show another');
  expect(screen.getByText(/card$/).props.children).not.toBe(before);
});
