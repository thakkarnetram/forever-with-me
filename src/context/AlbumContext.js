import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import {AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AlbumStore} from '../data/AlbumStore';
import {createPhotoFiles} from '../data/photoFiles';
import {useAuth} from './AuthContext';

const RETRY_EVERY = 30000;
const AlbumContext = createContext(null);

export const AlbumProvider = ({children}) => {
  const {api, user} = useAuth();
  const [store, setStore] = useState(null);

  useEffect(() => {
    const next = new AlbumStore({
      storage: AsyncStorage,
      api,
      files: createPhotoFiles(user.id),
      userId: user.id,
    });
    setStore(next);
    next.load().then(() => next.sync());

    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') {
        next.sync();
      }
    });
    const retry = setInterval(() => {
      if (next.syncState === 'offline' && AppState.currentState === 'active') {
        next.sync();
      }
    }, RETRY_EVERY);
    return () => {
      next.close();
      appState.remove();
      clearInterval(retry);
    };
  }, [api, user.id]);

  return (
    store && (
      <AlbumContext.Provider value={store}>{children}</AlbumContext.Provider>
    )
  );
};

// Re-renders whenever anything in the album changes.
export const useAlbum = () => {
  const store = useContext(AlbumContext);
  useSyncExternalStore(store.subscribe, store.getVersion);
  const people = store.list('lovedOnes').reverse();
  const person =
    people.find(p => p.id === store.meta.currentPersonId) || people[0];
  const theirs = kind =>
    store.list(kind).filter(r => r.lovedOneId === person?.id);
  return {
    store,
    people,
    person,
    sayings: theirs('sayings'),
    memories: theirs('memories'),
    letters: theirs('letters'),
    ownLetters: store.list('letters').filter(l => !l.lovedOneId),
  };
};
