import React, {useState} from 'react';
import {StyleSheet, Text} from 'react-native';
import {Button, ErrorText, Row, Screen, TopBar} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {makeCopy} from '../../data/makeCopy';
import {type} from '../../theme/theme';

const CopyScreen = ({navigation}) => {
  const {store, people} = useAlbum();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const missing = store.missingPhotos().length;

  const make = async () => {
    setBusy(true);
    setDone(false);
    setError('');
    try {
      await store.sync();
      const left = store.missingPhotos().length;
      if (left) {
        setError(
          `${left} ${
            left === 1 ? 'photo hasn’t' : 'photos haven’t'
          } reached this phone yet. Please check your internet and try again.`,
        );
      } else {
        setDone(await makeCopy(store));
      }
    } catch {
      setError('The copy couldn’t be made. Is your phone’s storage full?');
    }
    setBusy(false);
  };

  return (
    <Screen
      top={<TopBar icon="back" onIcon={navigation.goBack} />}
      footer={
        <>
          <Text style={[type.small, styles.warning]}>
            The copy itself isn’t encrypted. Keep it somewhere safe.
          </Text>
          <Button
            label={done ? 'Make another copy' : 'Make my copy'}
            busy={busy}
            onPress={make}
          />
        </>
      }>
      <Text accessibilityRole="header" style={type.title}>
        A copy of everything, to keep
      </Text>
      <Text style={[type.body, styles.intro]}>
        One ZIP file that opens without this app. Inside, “Open me” shows
        everything in any web browser. It’s yours, whatever happens.
      </Text>
      <Row label="People" value={String(people.length)} />
      <Row label="Sayings" value={String(store.list('sayings').length)} />
      <Row
        label="Photos and memories"
        value={String(store.list('memories').length)}
      />
      <Row last label="Letters" value={String(store.list('letters').length)} />
      {busy && missing > 0 && (
        <Text accessibilityLiveRegion="polite" style={type.small}>
          Getting your photos. {missing} to go.
        </Text>
      )}
      {done && (
        <Text accessibilityLiveRegion="polite" style={[type.item, styles.done]}>
          Your copy is saved.
        </Text>
      )}
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
};

const styles = StyleSheet.create({
  intro: {marginTop: 8, marginBottom: 12},
  warning: {marginBottom: 10},
  done: {marginTop: 12},
});

export default CopyScreen;
