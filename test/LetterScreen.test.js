import {Alert} from 'react-native';
import {act, fireEvent, screen} from '@testing-library/react-native';
import LetterScreen from '../src/screens/letters/LetterScreen';
import {answerAlert, kamla, openScreen, settle} from './support/screen';

const old = {
  id: 'l1',
  lovedOneId: 'p1',
  text: 'Dear Kamla, happy Diwali',
  createdAt: '2024-10-20T10:00:00.000Z',
};
const album = {people: [kamla], letters: [old]};
const write = text =>
  fireEvent.changeText(screen.getByLabelText('Your letter'), text);
const leave = async tryToLeave => {
  await act(async () => tryToLeave());
  await settle();
};

beforeEach(() => {
  jest.spyOn(Alert, 'alert').mockReset().mockImplementation(() => {});
});

test('saves by itself while writing', async () => {
  const {server} = await openScreen(LetterScreen, {
    params: {personId: 'p1'},
    album,
  });
  await write('Dear Kamla,\n\nI couldn’t sleep');
  expect(server.sent('PUT')).toEqual([]);
  await act(() => new Promise(resolve => setTimeout(resolve, 1300)));
  await settle();
  const [{body}] = server.sent('PUT /letters/');
  expect(body).toMatchObject({
    lovedOneId: 'p1',
    text: 'Dear Kamla,\n\nI couldn’t sleep',
  });
  expect(screen.getByText('Saved and encrypted')).toBeTruthy();
});

test('going back straight away saves too', async () => {
  const {navigation, server, tryToLeave} = await openScreen(LetterScreen, {
    params: {},
    album,
  });
  await write('Today was hard');
  await leave(tryToLeave);
  const [{body}] = server.sent('PUT /letters/');
  expect(body.text).toBe('Today was hard');
  expect(body.lovedOneId).toBeUndefined();
  expect(navigation.dispatch).toHaveBeenCalledWith('GO_BACK');
});

test('an untouched letter leaves nothing behind', async () => {
  const {navigation, server, tryToLeave} = await openScreen(LetterScreen, {
    params: {personId: 'p1'},
    album,
  });
  await leave(tryToLeave);
  expect(server.sent('PUT')).toEqual([]);
  expect(navigation.dispatch).toHaveBeenCalled();
});

test('an emptied letter is kept unless deleting is confirmed', async () => {
  const {navigation, server, tryToLeave} = await openScreen(LetterScreen, {
    params: {personId: 'p1', id: 'l1'},
    album,
  });
  await write('');
  await leave(tryToLeave);
  await answerAlert('Keep it');
  expect(navigation.dispatch).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Your letter').props.value).toBe(old.text);

  await write('');
  await leave(tryToLeave);
  await answerAlert('Delete');
  expect(server.sent('DELETE /letters/l1')).toHaveLength(1);
  expect(navigation.dispatch).toHaveBeenCalledWith('GO_BACK');
});
