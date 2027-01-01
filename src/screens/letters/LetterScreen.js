import React, {useEffect, useRef, useState} from 'react';
import {
  Alert,
  AppState,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {ErrorText, Link, Screen, TopBar} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {newId} from '../../data/id';
import {letterDate} from '../../data/words';
import {colors, fontForWords, night, type} from '../../theme/theme';

const SAVE_AFTER = 1200;
const isNight = () => {
  const hour = new Date().getHours();
  return hour >= 21 || hour < 6;
};

// Saves by itself: while writing, on leaving, and when the app goes away.
const LetterScreen = ({navigation, route}) => {
  const {store} = useAlbum();
  const {personId} = route.params;
  const person = store.get('lovedOnes', personId);
  const id = useRef(route.params.id || newId()).current;
  const record = store.get('letters', id);
  const original = useRef(record?.text).current;
  const greeting = person ? `Dear ${person.name},\n\n` : '';
  const [text, setText] = useState(original ?? greeting);
  const [error, setError] = useState('');
  const [dark] = useState(isNight);
  const page = dark ? night : colors;
  const latest = useRef(text);
  const saved = useRef(text);
  const timer = useRef(null);

  const write = async value => {
    clearTimeout(timer.current);
    const previous = saved.current;
    if (value === previous || !value.trim()) {
      return;
    }
    saved.current = value;
    try {
      await store.save('letters', {id, lovedOneId: personId, text: value});
      setError('');
    } catch {
      saved.current = previous;
      setError('This couldn’t be saved on your phone. Is its storage full?');
    }
  };
  const writeNow = useRef(write);
  writeNow.current = write;

  const change = value => {
    setText(value);
    latest.current = value;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => writeNow.current(value), SAVE_AFTER);
  };

  useEffect(() => {
    const appState = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        writeNow.current(latest.current);
      }
    });
    return () => {
      appState.remove();
      clearTimeout(timer.current);
    };
  }, []);

  // Leaving saves first. An emptied letter is only deleted after asking.
  const leaving = useRef(false);
  const leave = useRef(null);
  leave.current = async go => {
    const value = latest.current;
    const empty = !value.trim() || value.trim() === greeting.trim();
    if (!empty) {
      await write(value);
      if (saved.current === value) {
        go();
      }
      return;
    }
    clearTimeout(timer.current);
    if (!store.get('letters', id)) {
      go();
    } else if (original === undefined) {
      await store.remove('letters', id); // started and emptied just now
      go();
    } else {
      askToDelete(go, () => {
        setText(original);
        latest.current = original;
        writeNow.current(original);
      });
    }
  };
  useEffect(
    () =>
      navigation.addListener('beforeRemove', event => {
        if (leaving.current) {
          return;
        }
        event.preventDefault();
        leave.current(() => {
          leaving.current = true;
          navigation.dispatch(event.data.action);
        });
      }),
    [navigation],
  );

  const askToDelete = (go, keep) =>
    Alert.alert('Delete this letter?', 'It can’t be undone.', [
      {text: 'Keep it', style: 'cancel', onPress: keep},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          clearTimeout(timer.current);
          leaving.current = true;
          await store.remove('letters', id);
          go();
        },
      },
    ]);

  let status = '';
  if (record) {
    status = 'Saved and encrypted';
    if (record.dirty) {
      status =
        store.syncState === 'offline'
          ? 'Offline. Saved on this phone, will sync later.'
          : 'Saved on this phone';
    }
  }

  return (
    <Screen
      scroll={false}
      background={page.paper}
      top={
        <TopBar
          night={dark}
          icon="back"
          onIcon={navigation.goBack}
          title={letterDate(record?.createdAt ?? new Date().toISOString())}
          action="Done"
          onAction={navigation.goBack}
        />
      }>
      {dark && <StatusBar barStyle="light-content" />}
      <ErrorText color={page.ink}>{error}</ErrorText>
      <TextInput
        accessibilityLabel="Your letter"
        autoFocus={!original}
        keyboardAppearance={dark ? 'dark' : 'light'}
        maxLength={20000}
        multiline
        onChangeText={change}
        selectionColor={page.blue}
        style={[
          styles.words,
          {color: page.ink, fontFamily: fontForWords(text)},
        ]}
        value={text}
      />
      <View style={styles.foot}>
        <Text style={[type.small, styles.status, {color: page.inkSoft}]}>
          {status}
        </Text>
        {!!record && (
          <Link
            label="Delete"
            color={page.seal}
            onPress={() => askToDelete(navigation.goBack)}
          />
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  words: {
    flex: 1,
    fontSize: 18,
    lineHeight: 30,
    padding: 0,
    textAlignVertical: 'top',
  },
  foot: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  status: {flex: 1},
});

export default LetterScreen;
