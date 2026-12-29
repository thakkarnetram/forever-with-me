import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from 'react-native-config';
import {createApi} from '../api/client';

const KEY = 'session';
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({children}) => {
  const [status, setStatus] = useState('loading'); // loading | signedOut | signedIn
  const [user, setUser] = useState(null);
  const session = useRef(null);

  const value = useMemo(() => {
    const end = async () => {
      session.current = null;
      setUser(null);
      setStatus('signedOut');
      await AsyncStorage.removeItem(KEY);
    };
    const api = createApi(Config.API_URL, {
      get: () => session.current,
      setToken: async token => {
        if (session.current) {
          session.current = {...session.current, token};
          await AsyncStorage.setItem(KEY, JSON.stringify(session.current));
        }
      },
      // The album stays on the phone, ready for when the same person signs in.
      expire: end,
    });
    return {
      api,
      verify: async (email, code) => {
        const next = await api.verifyOtp(email, code);
        await AsyncStorage.setItem(KEY, JSON.stringify(next));
        session.current = next;
        setUser(next.user);
        setStatus('signedIn');
      },
      signOut: async () => {
        const refreshToken = session.current?.refreshToken;
        await end();
        if (refreshToken) {
          api.logout(refreshToken).catch(() => {});
        }
      },
    };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        session.current = JSON.parse(await AsyncStorage.getItem(KEY));
      } catch {
        session.current = null;
      }
      setUser(session.current?.user ?? null);
      setStatus(session.current ? 'signedIn' : 'signedOut');
    })();
  }, []);

  return (
    <AuthContext.Provider value={{...value, status, user}}>
      {children}
    </AuthContext.Provider>
  );
};
