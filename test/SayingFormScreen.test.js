import {Alert} from 'react-native';
import {fireEvent, screen} from '@testing-library/react-native';
import SayingFormScreen from '../src/screens/sayings/SayingFormScreen';
import {answerAlert, kamla, openScreen, saying, settle} from './support/screen';

const album = {people: [kamla], sayings: [saying('s1', 'Eat something.')]};
const words = () => screen.getByLabelText('What did Kamla say?');
const press = async name => {
  await fireEvent.press(screen.getByRole('button', {name}));
  await settle();
};

beforeEach(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

test('saves a new card and shows it in the list', async () => {
  const {navigation, server} = await openScreen(SayingFormScreen, {
    params: {personId: 'p1'},
    album,
  });
  await press('Save'); // nothing written yet
  expect(server.sent('PUT')).toEqual([]);

  await fireEvent.changeText(words(), 'ચિંતા ના કર ');
  await press('ગુજરાતી');
  await press('Save');
  const [{request, body}] = server.sent('PUT /sayings/');
  expect(body).toMatchObject({
    lovedOneId: 'p1',
    text: 'ચિંતા ના કર',
    language: 'gu',
  });
  expect(navigation.popTo).toHaveBeenCalledWith('Tabs', {
    screen: 'Sayings',
    params: {
      saved: expect.objectContaining({
        id: request.split('/').at(-1),
        isNew: true,
      }),
    },
  });
});

test('leaving a half-written card asks first', async () => {
  const {navigation, tryToLeave} = await openScreen(SayingFormScreen, {
    params: {personId: 'p1'},
    album,
  });
  expect(tryToLeave().preventDefault).not.toHaveBeenCalled();
  await fireEvent.changeText(words(), 'Call me');
  expect(tryToLeave().preventDefault).toHaveBeenCalled();
  expect(navigation.dispatch).not.toHaveBeenCalled();
  await answerAlert('Leave');
  expect(navigation.dispatch).toHaveBeenCalledWith('GO_BACK');
});

test('deletes a card only after asking', async () => {
  const {server} = await openScreen(SayingFormScreen, {
    params: {personId: 'p1', id: 's1'},
    album,
  });
  await press('Delete this card');
  await answerAlert('Keep it');
  expect(server.sent('DELETE')).toEqual([]);
  await answerAlert('Delete');
  expect(server.sent('DELETE /sayings/s1')).toHaveLength(1);
});
