import {files} from '@dr.pogodin/react-native-fs';
import {saveDocuments} from '@react-native-documents/picker';
import {fireEvent, screen} from '@testing-library/react-native';
import {zip} from 'react-native-zip-archive';
import CopyScreen from '../src/screens/you/CopyScreen';
import {kamla, openScreen, saying, settle} from './support/screen';
import {createServer} from './support/server';

const INSIDE = '/cache/copy/Forever With Me';
const at = '2025-01-01T00:00:00.000Z';
const album = {
  people: [{...kamla, photoId: 'ph1'}],
  sayings: [saying('s1', '<b>Eat</b> first')],
  memories: [
    {
      id: 'm1',
      lovedOneId: 'p1',
      text: 'Terrace',
      photoId: 'ph2',
      createdAt: at,
    },
  ],
  letters: [
    {id: 'l1', lovedOneId: 'p1', text: 'Dear Kamla', createdAt: at},
    {id: 'l2', text: 'To me', createdAt: at},
  ],
  photos: ['ph1', 'ph2'],
};
const make = async () => {
  await fireEvent.press(screen.getByRole('button', {name: 'Make my copy'}));
  await settle();
};

beforeEach(() => {
  saveDocuments.mockClear();
});

test('puts everything in the copy, and leaves nothing behind', async () => {
  let inside;
  zip.mockImplementationOnce(async () => {
    inside = new Map(files);
  });
  await openScreen(CopyScreen, {album});
  await make();

  const page = inside.get(`${INSIDE}/Open me.html`);
  for (const text of ['Kamla', 'Terrace', 'Dear Kamla', 'To me']) {
    expect(page).toContain(text);
  }
  expect(page).toContain('&lt;b&gt;Eat&lt;/b&gt; first');
  // Inside the page, so they show without the rest of the ZIP.
  expect(page).toContain('src="data:image/jpeg;base64,ph1"');
  expect(page).toContain('src="data:image/jpeg;base64,ph2"');
  expect(page).not.toContain('photo:ph');
  expect(inside.get(`${INSIDE}/photos/0001.jpg`)).toBe('ph1');
  const data = JSON.parse(inside.get(`${INSIDE}/data.json`));
  expect(data.memories[0].photo).toBe('photos/0002.jpg');
  expect(data.letters).toHaveLength(2);

  expect(screen.getByText('Your copy is saved.')).toBeTruthy();
  expect([...files.keys()].filter(p => p.startsWith('/cache/copy'))).toEqual(
    [],
  );
});

test('offline, it says which photos are still missing', async () => {
  const server = createServer();
  server.online = false;
  await openScreen(CopyScreen, {album: {...album, photos: ['ph1']}, server});
  await make();
  expect(screen.getByText(/1 photo hasn’t reached this phone/)).toBeTruthy();
  expect(saveDocuments).not.toHaveBeenCalled();
});

test('changing your mind is not an error', async () => {
  saveDocuments.mockRejectedValueOnce({code: 'OPERATION_CANCELED'});
  await openScreen(CopyScreen, {album});
  await make();
  expect(screen.queryByText('Your copy is saved.')).toBeNull();
  expect(screen.queryByText(/couldn’t be made/)).toBeNull();
});

test('the file is named with the date where the user is', async () => {
  const local = [
    jest.spyOn(Date.prototype, 'getFullYear').mockReturnValue(2031),
    jest.spyOn(Date.prototype, 'getMonth').mockReturnValue(0),
    jest.spyOn(Date.prototype, 'getDate').mockReturnValue(2),
  ];
  await openScreen(CopyScreen, {album});
  await make();
  local.forEach(spy => spy.mockRestore());
  expect(saveDocuments).toHaveBeenCalledWith(
    expect.objectContaining({fileName: 'Forever With Me 2031-01-02.zip'}),
  );
});
