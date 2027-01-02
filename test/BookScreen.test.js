import {NativeModules} from 'react-native';
import {files} from '@dr.pogodin/react-native-fs';
import {fireEvent, screen} from '@testing-library/react-native';
import BookScreen from '../src/screens/you/BookScreen';
import {arjun, kamla, openScreen, saying, settle} from './support/screen';
import {createServer} from './support/server';

const at = '2025-01-01T00:00:00.000Z';
const album = {
  people: [{...kamla, photoId: 'ph1'}, arjun],
  sayings: [
    saying('s1', '<b>Eat</b> first'),
    saying('s2', 'Arjun said this', {lovedOneId: 'p2'}),
  ],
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
    {id: 'l1', lovedOneId: 'p1', text: 'Only for Kamla', createdAt: at},
    {id: 'l2', text: 'To me', createdAt: at},
  ],
  photos: ['ph1', 'ph2'],
};
const press = async name => {
  await fireEvent.press(screen.getByRole('button', {name}));
  await settle();
};

let book;
beforeEach(() => {
  book = null;
  NativeModules.Printer = {
    print: jest.fn(async url => {
      book = files.get(url.replace('file://', ''));
    }),
  };
});
afterEach(() => {
  delete NativeModules.Printer;
});

test('a book about one person, without the letters', async () => {
  await openScreen(BookScreen, {album});
  await press('Kamla');
  await press('Open the book');
  expect(book).toContain('&lt;b&gt;Eat&lt;/b&gt; first');
  expect(book).toContain('Terrace');
  expect(book).toContain('src="file:///documents/photos/u1/ph2.jpg"');
  expect(book).not.toContain('Arjun');
  expect(book).not.toContain('Only for Kamla');
  // Nothing readable stays behind.
  expect([...files.keys()].filter(p => p.startsWith('/cache/book'))).toEqual(
    [],
  );
});

test('letters go in only when chosen, and never the ones to myself', async () => {
  await openScreen(BookScreen, {album});
  await press('Kamla');
  await press('Put them in');
  await press('Open the book');
  expect(book).toContain('Only for Kamla');
  expect(book).not.toContain('To me');
});

test('offline, it says which photos are still missing', async () => {
  const server = createServer();
  server.online = false;
  await openScreen(BookScreen, {album: {...album, photos: ['ph1']}, server});
  await press('Kamla');
  await press('Open the book');
  expect(screen.getByText(/1 photo hasn’t reached this phone/)).toBeTruthy();
  expect(book).toBeNull();
});
