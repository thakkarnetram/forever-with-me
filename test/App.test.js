import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {render, screen} from '@testing-library/react-native';
import App from '../App';
import {kamla, savePhone} from './support/screen';
import {createServer} from './support/server';

let server;
beforeEach(async () => {
  await AsyncStorage.clear();
  server = createServer();
  server.online = false;
});

test('starts on the welcome page', async () => {
  await render(<App />);
  await screen.findByText('Some memories deserve a place to stay.');
});

test('opens a saved album with no internet', async () => {
  await savePhone({people: [kamla]});
  await render(<App />);
  await screen.findByRole('button', {name: 'Kamla. Change person'});
});

test('on a new phone with no internet, does not pretend the album is empty', async () => {
  await savePhone({});
  await render(<App />);
  await screen.findByText('We can’t reach your album right now');
});

test('asks who it is for when the album really is empty', async () => {
  server.online = true;
  await savePhone({});
  await render(<App />);
  await screen.findByText('This is a place for');
});
