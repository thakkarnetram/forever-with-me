import {Alert} from 'react-native';
import {fireEvent, screen} from '@testing-library/react-native';
import PersonFormScreen from '../src/screens/person/PersonFormScreen';
import {answerAlert, kamla, openScreen, saying, settle} from './support/screen';

const fill = (label, value) =>
  fireEvent.changeText(screen.getByLabelText(label), value);
const press = async name => {
  await fireEvent.press(screen.getByRole('button', {name}));
  await settle();
};

beforeEach(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

test('makes the first page', async () => {
  const {server} = await openScreen(PersonFormScreen, {album: {}, first: true});
  await fill('Their name', ' Kamla ');
  await press('Mother');
  await fill('Year born, optional', '1941');
  await press('Make Kamla’s page');
  expect(server.sent('PUT /loved-ones/')[0].body).toMatchObject({
    name: 'Kamla',
    relationship: 'mother',
    pronouns: 'name',
    birthDate: '1941',
  });
});

test('refuses years that make no sense', async () => {
  const {server} = await openScreen(PersonFormScreen, {album: {}});
  await fill('Their name', 'Kamla');
  await fill('Year born, optional', '41');
  await press('Make Kamla’s page');
  screen.getByText('Please write years with 4 digits, like 1941.');
  await fill('Year born, optional', '2020');
  await fill('Year passed, optional', '1941');
  await press('Make Kamla’s page');
  screen.getByText('The first year should come before the second.');
  expect(server.sent('PUT')).toEqual([]);
});

test('editing keeps a full date when its year is unchanged', async () => {
  const {navigation, server} = await openScreen(PersonFormScreen, {
    params: {id: 'p1'},
    album: {people: [{...kamla, birthDate: '1941-05-06'}]},
  });
  await fill('Their name', 'Kamla Ben');
  await press('Save');
  expect(server.sent('PUT /loved-ones/p1')[0].body).toMatchObject({
    name: 'Kamla Ben',
    birthDate: '1941-05-06',
  });
  expect(navigation.goBack).toHaveBeenCalled();
});

test('removes someone only after asking', async () => {
  const {server} = await openScreen(PersonFormScreen, {
    params: {id: 'p1'},
    album: {people: [kamla], sayings: [saying('s1', 'Eat something.')]},
  });
  await press('Remove Kamla');
  await answerAlert('Keep Kamla');
  expect(server.sent('DELETE')).toEqual([]);
  await answerAlert('Remove');
  expect(server.sent('DELETE /loved-ones/p1')).toHaveLength(1);
});
