import {Alert} from 'react-native';
import {files} from '@dr.pogodin/react-native-fs';
import {fireEvent, screen} from '@testing-library/react-native';
import MemoryFormScreen from '../src/screens/album/MemoryFormScreen';
import {
  answerAlert,
  choosePhoto,
  kamla,
  openScreen,
  settle,
} from './support/screen';

const diwali = {
  id: 'm1',
  lovedOneId: 'p1',
  text: 'Diwali',
  date: '2019-10',
  photoId: 'ph1',
  createdAt: '2025-01-01T00:00:00.000Z',
};
const album = {people: [kamla], memories: [diwali], photos: ['ph1']};
const press = async name => {
  await fireEvent.press(screen.getByRole('button', {name}));
  await settle();
};
const onPhone = () => [...files.keys()].filter(p => p.startsWith('/documents'));

beforeEach(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

test('adds a photo with its story, month and place', async () => {
  const {navigation, server} = await openScreen(MemoryFormScreen, {
    params: {personId: 'p1'},
    album: {people: [kamla]},
  });
  await press('Save'); // nothing added yet
  expect(server.sent('PUT')).toEqual([]);

  choosePhoto();
  await press('Add a photo');
  await fireEvent.changeText(screen.getByLabelText('The story'), 'The terrace ');
  await fireEvent.changeText(screen.getByLabelText('Year, optional'), '2019');
  await press('Oct');
  await fireEvent.changeText(screen.getByLabelText('Place, optional'), 'Surat');
  await press('Save');

  const [photo] = server.sent('PUT /photos/');
  const [{body}] = server.sent('PUT /memories/');
  expect(photo.body).toEqual({data: 'SMALL'});
  expect(body).toMatchObject({
    lovedOneId: 'p1',
    text: 'The terrace',
    date: '2019-10',
    place: 'Surat',
    photoId: photo.request.split('/').at(-1),
  });
  expect(navigation.popTo).toHaveBeenCalledWith(
    'Tabs',
    expect.objectContaining({screen: 'Album'}),
  );
});

test('taking the photo out keeps the story', async () => {
  const {server} = await openScreen(MemoryFormScreen, {
    params: {personId: 'p1', id: 'm1'},
    album,
  });
  await press('Take it out');
  await press('Save');
  const [{body}] = server.sent('PUT /memories/m1');
  expect(body.text).toBe('Diwali');
  expect(body.photoId).toBeUndefined();
  expect(onPhone()).toEqual([]);
});

test('a photo that cannot be opened says so', async () => {
  const picker = require('react-native-image-picker');
  picker.launchImageLibrary.mockResolvedValueOnce({errorCode: 'others'});
  await openScreen(MemoryFormScreen, {params: {personId: 'p1'}, album});
  await press('Add a photo');
  expect(screen.getByText(/couldn’t be opened/)).toBeTruthy();
});

test('asks before leaving unsaved work, and before deleting', async () => {
  const {server, tryToLeave} = await openScreen(MemoryFormScreen, {
    params: {personId: 'p1', id: 'm1'},
    album,
  });
  expect(tryToLeave().preventDefault).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('The story'), 'Changed');
  expect(tryToLeave().preventDefault).toHaveBeenCalled();

  await press('Delete this memory');
  await answerAlert('Keep it');
  expect(server.sent('DELETE')).toEqual([]);
  await answerAlert('Delete');
  expect(server.sent('DELETE /memories/m1')).toHaveLength(1);
  expect(onPhone()).toEqual([]);
});
