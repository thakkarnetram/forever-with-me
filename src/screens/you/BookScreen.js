import React, {useState} from 'react';
import {StyleSheet, Text} from 'react-native';
import {
  Button,
  Chips,
  ErrorText,
  Label,
  Row,
  Screen,
  TopBar,
} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {makeBook} from '../../data/makeBook';
import {type} from '../../theme/theme';

const LETTERS = [
  {value: false, label: 'Leave them out'},
  {value: true, label: 'Put them in'},
];

const BookScreen = ({navigation}) => {
  const {store, people, person: current} = useAlbum();
  const [personId, setPersonId] = useState(current?.id);
  const [withLetters, setWithLetters] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const person = people.find(p => p.id === personId) ?? people[0];
  if (!person) {
    return null;
  }
  const count = kind =>
    store.list(kind).filter(r => r.lovedOneId === person.id).length;
  const sayings = count('sayings');
  const memories = count('memories');
  const letters = count('letters');
  const empty = !sayings && !memories && !(withLetters && letters);

  const make = async () => {
    setBusy(true);
    setError('');
    try {
      await store.sync(); // brings photos that aren't on this phone yet
      const missing = new Set(store.missingPhotos());
      const needed = [
        person,
        ...store.list('memories').filter(m => m.lovedOneId === person.id),
      ].filter(r => missing.has(r.photoId)).length;
      if (needed) {
        setError(
          `${needed} ${
            needed === 1 ? 'photo hasn’t' : 'photos haven’t'
          } reached this phone yet. Please check your internet and try again.`,
        );
      } else {
        await makeBook(store, person, withLetters);
      }
    } catch {
      setError('The book couldn’t be made. Please try again.');
    }
    setBusy(false);
  };

  return (
    <Screen
      top={<TopBar icon="back" onIcon={navigation.goBack} />}
      footer={
        <>
          <Text style={[type.small, styles.note]}>
            {empty
              ? `Add a saying or a memory of ${person.name} first.`
              : 'A saved book isn’t encrypted. Anyone who has it can read it.'}
          </Text>
          <Button
            label="Open the book"
            busy={busy}
            disabled={empty}
            onPress={make}
          />
        </>
      }>
      <Text accessibilityRole="header" style={type.title}>
        A book about {person.name}
      </Text>
      <Text style={[type.body, styles.intro]}>
        On the next screen, choose “Save as PDF” to keep it or send it to
        family. Or choose a printer.
      </Text>
      {people.length > 1 && (
        <>
          <Label>Who is it about?</Label>
          <Chips
            options={people.map(p => ({value: p.id, label: p.name}))}
            value={person.id}
            onChange={setPersonId}
          />
        </>
      )}
      <Row label="Sayings" value={String(sayings)} />
      <Row last label="Photos and memories" value={String(memories)} />
      {letters > 0 && (
        <>
          <Label>{`Your letters to ${person.name}`}</Label>
          <Chips
            options={LETTERS}
            value={withLetters}
            onChange={setWithLetters}
          />
        </>
      )}
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
};

const styles = StyleSheet.create({
  intro: {marginTop: 8, marginBottom: 12},
  note: {marginBottom: 10},
});

export default BookScreen;
