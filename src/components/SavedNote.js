import React, {useEffect, useRef} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useAlbum} from '../context/AlbumContext';
import {colors, type} from '../theme/theme';
import Seal from './Seal';
import {Link} from './ui';

const SHOWN_FOR = 6000;

// Only says "encrypted" once the server really has it.
const SavedNote = ({kind, id, onUndo, onDone}) => {
  const {store} = useAlbum();
  const record = store.get(kind, id);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => done.current(), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, []);

  if (!record) {
    return null;
  }
  let message = 'Saved and encrypted.';
  if (record.dirty) {
    message =
      store.syncState === 'syncing'
        ? 'Saved on this phone.'
        : 'Saved on this phone. It will sync when you’re online.';
  }
  return (
    <View accessibilityLiveRegion="polite" style={styles.note}>
      {!record.dirty && <Seal small />}
      <Text style={styles.text}>{message}</Text>
      {onUndo && (
        <Link
          label="Undo"
          color="#B6C3E2"
          onPress={() => {
            onUndo();
            onDone();
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  note: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.ink,
  },
  text: {...type.body, color: '#F1EFE9', flex: 1},
});

export default SavedNote;
