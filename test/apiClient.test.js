import {createApi} from '../src/api/client';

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
