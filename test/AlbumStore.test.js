import {AlbumStore} from '../src/data/AlbumStore';

const memoryStorage = () => {
  const data = new Map();
  return {
    data,
    getAllKeys: async () => [...data.keys()],
    multiGet: async keys => keys.map(k => [k, data.get(k) ?? null]),
    setItem: async (k, v) => void data.set(k, v),
    removeItem: async k => void data.delete(k),
    multiRemove: async keys => keys.forEach(k => data.delete(k)),
  };
};
const failure = status => Object.assign(new Error('failed'), {status});

const memoryFiles = () => {
  const data = new Map();
  return {
    data,
    pathOf: id => `/photos/${id}.jpg`,
    list: async () => [...data.keys()],
    keep: async (from, id) => void data.set(id, from),
    read: async id => data.get(id),
    write: async (id, value) => void data.set(id, value),
    remove: async id => void data.delete(id),
    eraseAll: async () => data.clear(),
  };
};

let storage;
let files;
let api;
let store;
const make = () => new AlbumStore({storage, api, files, userId: 'u1'});

beforeEach(async () => {
  storage = memoryStorage();
  files = memoryFiles();
  api = {
    save: jest.fn(async () => {}),
    remove: jest.fn(async () => {}),
    savePhoto: jest.fn(async () => {}),
    photo: jest.fn(async () => ({data: 'PICTURE'})),
    changes: jest.fn(async () => ({cursor: 'c1', changes: {}})),
  };
  store = make();
  await store.load();
});

test('saves on the phone when offline, and sends it later, people first', async () => {
  api.save.mockRejectedValue(failure(0));
  const person = await store.save('lovedOnes', {name: 'Kamla'});
  await store.save('sayings', {
    lovedOneId: person.id,
    text: 'Call me when you reach.',
  });
  await store.sync();
  expect(store.syncState).toBe('offline');

  const reopened = make();
  await reopened.load();
  expect(reopened.pending()).toBe(2);
  api.save.mockReset().mockResolvedValue();
  await reopened.sync();
  expect(api.save.mock.calls.map(call => call[0])).toEqual([
    'loved-ones',
    'sayings',
  ]);
  expect(api.save.mock.calls[0][2]).not.toHaveProperty('dirty');
  expect(reopened.pending()).toBe(0);
});

test('an edit made while sending is kept and sent too', async () => {
  let release;
  api.save.mockImplementationOnce(
    () => new Promise(resolve => (release = resolve)),
  );
  const person = await store.save('lovedOnes', {name: 'First'});
  await store.save('lovedOnes', {id: person.id, name: 'Second'});
  release();
  await store.sync();
  expect(store.get('lovedOnes', person.id)).toMatchObject({
    name: 'Second',
    dirty: false,
  });
  expect(api.save.mock.calls.at(-1)[2].name).toBe('Second');
});

test('changes from the server do not replace unsent edits', async () => {
  const person = await store.save('lovedOnes', {name: 'Old'});
  await store.sync();
  api.save.mockRejectedValue(failure(422));
  api.changes.mockResolvedValue({
    cursor: 'c2',
    changes: {
      lovedOnes: [
        {id: person.id, name: 'From server', createdAt: 'a'},
        {id: 'other', name: 'Arjun', createdAt: 'b'},
      ],
    },
  });
  await store.save('lovedOnes', {id: person.id, name: 'Mine'});
  await store.sync();
  expect(store.get('lovedOnes', person.id).name).toBe('Mine');
  expect(store.get('lovedOnes', 'other').name).toBe('Arjun');
});

test('removing a person removes their sayings, and is retried until it arrives', async () => {
  const person = await store.save('lovedOnes', {name: 'Kamla'});
  await store.save('sayings', {lovedOneId: person.id, text: 'x'});
  await store.sync();
  api.remove.mockRejectedValueOnce(failure(0));
  await store.remove('lovedOnes', person.id);
  await store.sync();
  expect(store.list('lovedOnes')).toEqual([]);
  expect(store.list('sayings')).toEqual([]);
  await store.sync();
  expect(api.remove).toHaveBeenLastCalledWith('loved-ones', person.id);
  expect([...storage.data.keys()]).toEqual(['album:u1:meta']);
});

test('one refused record is kept and does not block the rest', async () => {
  api.save.mockRejectedValueOnce(failure(400));
  const bad = await store.save('lovedOnes', {name: 'bad'});
  await store.save('lovedOnes', {name: 'good'});
  await store.sync();
  expect(store.get('lovedOnes', bad.id)).toMatchObject({
    name: 'bad',
    rejected: true,
  });
  expect(store.pending()).toBe(1);
  expect(store.syncState).toBe('idle');
});

test('deletes from another phone arrive', async () => {
  const person = await store.save('lovedOnes', {name: 'Kamla'});
  await store.sync();
  api.changes.mockResolvedValue({
    cursor: 'c2',
    changes: {lovedOnes: [{id: person.id, deleted: true}]},
  });
  await store.sync();
  expect(store.list('lovedOnes')).toEqual([]);
});

test('erasing leaves nothing behind for this user only', async () => {
  storage.data.set('album:u2:meta', '{}');
  await store.save('lovedOnes', {name: 'Kamla'});
  await store.erase();
  expect([...storage.data.keys()]).toEqual(['album:u2:meta']);
});

const withPerson = async () => {
  const person = await store.save('lovedOnes', {name: 'Kamla'});
  await store.sync();
  return {lovedOneId: person.id};
};

test('a photo is sent once, before the memory that uses it', async () => {
  const theirs = await withPerson();
  const order = [];
  api.savePhoto.mockImplementation(async (id, data) => order.push(data));
  api.save.mockImplementation(async path => order.push(path));
  const memory = await store.save('memories', {...theirs, text: 'A'}, 'small');
  await store.sync();
  expect(order).toEqual(['small', 'memories']);
  expect(api.save.mock.calls.at(-1)[2]).not.toHaveProperty('photoSent');

  await store.save('memories', {id: memory.id, text: 'B'});
  await store.sync();
  expect(order).toEqual(['small', 'memories', 'memories']);
  expect(store.pending()).toBe(0);
});

test('if the server lost the photo, it is sent again', async () => {
  const theirs = await withPerson();
  api.save.mockRejectedValueOnce(failure(422));
  await store.save('memories', theirs, 'small');
  await store.sync();
  await store.sync();
  expect(api.savePhoto).toHaveBeenCalledTimes(2);
  expect(store.pending()).toBe(0);
});

test('a photo leaves the phone when replaced, deleted, or its person goes', async () => {
  const theirs = await withPerson();
  const first = await store.save('memories', theirs, 'one');
  const second = await store.save('memories', {id: first.id}, 'two');
  expect([...files.data.keys()]).toEqual([second.photoId]);
  await store.remove('memories', first.id);
  expect(files.data.size).toBe(0);

  await store.save('memories', theirs, 'three');
  await store.save('letters', {...theirs, text: 'Dear Kamla'});
  await store.save('letters', {text: 'To myself'});
  await store.remove('lovedOnes', theirs.lovedOneId);
  expect(files.data.size).toBe(0);
  expect(store.list('memories')).toEqual([]);
  expect(store.list('letters').map(l => l.text)).toEqual(['To myself']);
});

test('a new phone fetches the photos, and one lost photo does not stop the rest', async () => {
  const memory = (id, photoId) => ({
    id,
    photoId,
    lovedOneId: 'p1',
    createdAt: '2025-01-01T00:00:00.000Z',
  });
  api.changes.mockResolvedValueOnce({
    cursor: 'c2',
    changes: {memories: [memory('m1', 'lost'), memory('m2', 'found')]},
  });
  api.photo.mockImplementation(async id => {
    if (id === 'lost') {
      throw failure(404);
    }
    return {data: 'PICTURE'};
  });
  await store.sync();
  expect(store.syncState).toBe('idle');
  expect(store.photoUri('found')).toBe('file:///photos/found.jpg');
  expect(store.photoUri('lost')).toBeNull();
  expect(store.missingPhotos()).toEqual([]);

  const reopened = make();
  files.data.set('stray', 'x');
  await reopened.load();
  expect([...files.data.keys()]).toEqual(['found']);
});
