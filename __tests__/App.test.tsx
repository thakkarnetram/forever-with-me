/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';

const person = '11111111-1111-4111-8111-111111111111';
const session = {
  token: 't',
  refreshToken: 'r',
  user: {id: 'u1', email: 'a@example.com'},
};

const show = async () => {
  let tree: any;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => {
    await new Promise(resolve => setTimeout(resolve, 50));
  });
  const text = JSON.stringify(tree.toJSON());
  await ReactTestRenderer.act(async () => tree.unmount());
  return text;
};
const reply = (status: number, body: object) => ({
  ok: status < 400,
  status,
  text: async () => JSON.stringify(body),
});

beforeEach(async () => {
  await AsyncStorage.clear();
  (globalThis as any).fetch = jest.fn(async () => {
    throw new Error('offline');
  });
});

test('starts on the welcome page', async () => {
  expect(await show()).toContain('Some memories deserve a place to stay.');
});

test('opens a saved album with no internet', async () => {
  await AsyncStorage.setItem('session', JSON.stringify(session));
  await AsyncStorage.setItem(
    `album:u1:lovedOnes:${person}`,
    JSON.stringify({
      id: person,
      name: 'Kamla',
      createdAt: '2025-01-01T00:00:00.000Z',
    }),
  );
  expect(await show()).toContain('Kamla');
});

test('on a new phone with no internet, does not pretend the album is empty', async () => {
  await AsyncStorage.setItem('session', JSON.stringify(session));
  expect(await show()).toContain('We can’t reach your album right now');
});

test('asks who it is for when the album really is empty', async () => {
  await AsyncStorage.setItem('session', JSON.stringify(session));
  (globalThis as any).fetch = jest.fn(async () =>
    reply(200, {
      cursor: '2025-01-01T00:00:00.000Z',
      changes: {lovedOnes: [], sayings: []},
    }),
  );
  expect(await show()).toContain('This is a place for');
});
