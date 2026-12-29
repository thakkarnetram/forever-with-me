import {AlbumStore} from '../src/data/AlbumStore';
import {createApi} from '../src/api/client';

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

let storage;
let api;
let store;
const make = () => new AlbumStore({storage, api, userId: 'u1'});

beforeEach(async () => {
  storage = memoryStorage();
  api = {
    save: jest.fn(async () => {}),
    remove: jest.fn(async () => {}),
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

describe('api client', () => {
  const reply = (status, body = {}) => ({
    ok: status < 400,
    status,
    text: async () => JSON.stringify(body),
  });

  test('refreshes an expired token once for simultaneous requests', async () => {
    const session = {token: 'old', refreshToken: 'r'};
    const expire = jest.fn();
    global.fetch = jest.fn(async (url, {headers}) => {
      if (url.endsWith('/refresh')) {
        return reply(200, {token: 'new'});
      }
      return headers.Authorization === 'Bearer new'
        ? reply(200, {ok: true})
        : reply(401);
    });
    const client = createApi('http://x', {
      get: () => session,
      setToken: async token => void (session.token = token),
      expire,
    });
    await Promise.all([client.changes(), client.changes()]);
    expect(
      global.fetch.mock.calls.filter(([url]) => url.endsWith('/refresh')),
    ).toHaveLength(1);
    expect(expire).not.toHaveBeenCalled();
  });

  test('signs out only when the server refuses the refresh, not when offline', async () => {
    const expire = jest.fn();
    let refreshReply = async () => {
      throw new Error('offline');
    };
    global.fetch = jest.fn(async url =>
      url.endsWith('/refresh') ? refreshReply() : reply(401),
    );
    const client = createApi('http://x', {
      get: () => ({token: 'old', refreshToken: 'r'}),
      setToken: async () => {},
      expire,
    });
    await expect(client.changes()).rejects.toMatchObject({status: 0});
    expect(expire).not.toHaveBeenCalled();
    refreshReply = async () => reply(401);
    await expect(client.changes()).rejects.toMatchObject({status: 401});
    expect(expire).toHaveBeenCalledTimes(1);
  });
});
