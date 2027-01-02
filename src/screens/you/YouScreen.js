import React, {useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import Icon from '../../components/Icon';
import Seal from '../../components/Seal';
import {Row, Screen, Section, TopBar} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {useAuth} from '../../context/AuthContext';
import {canMakeBook} from '../../data/makeBook';
import {capital} from '../../data/words';
import {colors, fonts, shadow, type} from '../../theme/theme';

const ago = iso => {
  const minutes = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (minutes < 1) {
    return 'just now';
  }
  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  }
  return `on ${new Date(iso).toLocaleDateString()}`;
};
const things = n => `${n} ${n === 1 ? 'change' : 'changes'}`;

const YouScreen = ({navigation}) => {
  const {user, signOut} = useAuth();
  const {store, people} = useAlbum();
  const [busy, setBusy] = useState(false);
  const pending = store.pending();
  const {lastSyncedAt} = store.meta;

  let title = 'Everything is encrypted';
  let detail = lastSyncedAt
    ? `Last synced ${ago(lastSyncedAt)}`
    : 'Not synced yet';
  if (pending) {
    title = `${things(pending)} waiting to sync`;
    detail = 'Safe on this phone. Encrypted and backed up once you’re online.';
  }

  const leave = async () => {
    await store.erase();
    await signOut();
  };
  const confirmSignOut = async () => {
    setBusy(true);
    await store.sync();
    setBusy(false);
    const left = store.pending();
    Alert.alert(
      left ? 'Not everything is synced' : 'Sign out?',
      left
        ? `${things(
            left,
          )} exist only on this phone. Signing out now deletes them for good.`
        : 'Everything is safely synced. It will be here when you sign in again.',
      [
        {text: 'Stay', style: 'cancel'},
        {
          text: left ? 'Sign out and lose them' : 'Sign out',
          style: left ? 'destructive' : 'default',
          onPress: leave,
        },
      ],
    );
  };

  return (
    <Screen top={<TopBar icon="back" onIcon={navigation.goBack} title="You" />}>
      <View style={styles.safe}>
        <Seal />
        <View style={styles.safeText}>
          <Text style={styles.safeTitle}>{title}</Text>
          <Text style={type.small}>{detail}</Text>
        </View>
      </View>
      {people.length > 0 && <Section>People</Section>}
      {people.map(p => (
        <Row
          key={p.id}
          label={p.name}
          value={capital(p.relationship)}
          right={<Icon name="right" size={16} color={colors.outline} />}
          onPress={() => navigation.navigate('PersonForm', {id: p.id})}
        />
      ))}
      <Section>Your data</Section>
      {people.length > 0 && canMakeBook() && (
        <Row
          label="Memory book"
          value="PDF or print"
          right={<Icon name="right" size={16} color={colors.outline} />}
          onPress={() => navigation.navigate('Book')}
        />
      )}
      <Row
        label="Copy of everything"
        value="Free"
        right={<Icon name="right" size={16} color={colors.outline} />}
        onPress={() => navigation.navigate('Copy')}
      />
      <Row
        label="How we keep it safe"
        right={<Icon name="right" size={16} color={colors.outline} />}
        onPress={() => navigation.navigate('Privacy', {again: true})}
      />
      <Section>Account</Section>
      <Row label={user.email} />
      <Row
        label={busy ? 'Syncing first…' : 'Sign out'}
        color={colors.blue}
        onPress={busy ? undefined : confirmSignOut}
      />
      <Row
        last
        label="Delete account"
        color={colors.seal}
        onPress={() => navigation.navigate('DeleteAccount')}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  safe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    marginTop: 4,
    backgroundColor: colors.card,
    ...shadow,
  },
  safeText: {flex: 1},
  safeTitle: {...type.item, fontFamily: fonts.sansBold},
});

export default YouScreen;
