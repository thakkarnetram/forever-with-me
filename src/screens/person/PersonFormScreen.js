import React, {useState} from 'react';
import {Alert, Pressable, StyleSheet, Text, View} from 'react-native';
import Photo, {usePhotoPick} from '../../components/Photo';
import Print from '../../components/Print';
import {
  Button,
  Chips,
  ErrorText,
  Label,
  LineInput,
  Link,
  Screen,
  TopBar,
} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {capital} from '../../data/words';
import {colors, fontForWords, type} from '../../theme/theme';

const RELATIONSHIPS = [
  'mother',
  'father',
  'grandmother',
  'grandfather',
  'partner',
  'sibling',
  'child',
  'friend',
].map(value => ({value, label: capital(value)}));

const yearOf = date => (date ? date.slice(0, 4) : '');

const PersonFormScreen = ({navigation, route}) => {
  const {store} = useAlbum();
  const editing = store.get('lovedOnes', route.params?.id);
  const [name, setName] = useState(editing?.name || '');
  const [relationship, setRelationship] = useState(editing?.relationship || '');
  const [pronouns, setPronouns] = useState(editing?.pronouns || 'name');
  const [born, setBorn] = useState(yearOf(editing?.birthDate));
  const [passed, setPassed] = useState(yearOf(editing?.passedDate));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [photoId, setPhotoId] = useState(editing?.photoId);
  const photo = usePhotoPick(setError);
  const shownName = name.trim();
  const first = !navigation.canGoBack();

  const save = async () => {
    const thisYear = new Date().getFullYear();
    for (const year of [born, passed]) {
      if (year && (!/^\d{4}$/.test(year) || Number(year) > thisYear)) {
        return setError('Please write years with 4 digits, like 1941.');
      }
    }
    if (born && passed && Number(born) > Number(passed)) {
      return setError('The first year should come before the second.');
    }
    setBusy(true);
    try {
      const person = await store.save(
        'lovedOnes',
        {
          id: editing?.id,
          photoId,
          name: shownName,
          relationship: relationship.trim(),
          pronouns,
          // Keep a fuller date if there is one and the year hasn't changed.
          birthDate:
            born === yearOf(editing?.birthDate)
              ? editing?.birthDate
              : born || undefined,
          passedDate:
            passed === yearOf(editing?.passedDate)
              ? editing?.passedDate
              : passed || undefined,
        },
        photo.path,
      );
      if (!editing) {
        await store.choosePerson(person.id);
      }
      if (!first) {
        navigation.goBack();
      }
    } catch {
      setError('This couldn’t be saved on your phone. Is its storage full?');
      setBusy(false);
    }
  };

  const remove = () =>
    Alert.alert(
      `Remove ${editing.name}?`,
      `This deletes ${editing.name}’s page and everything on it: sayings, photos, memories and letters. It can’t be undone.`,
      [
        {text: `Keep ${editing.name}`, style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            navigation.popToTop();
            store.remove('lovedOnes', editing.id);
          },
        },
      ],
    );

  let label = 'Make their page';
  if (editing) {
    label = 'Save';
  } else if (shownName) {
    label = `Make ${shownName}’s page`;
  }

  return (
    <Screen
      top={
        first ? (
          <TopBar action="You" onAction={() => navigation.navigate('You')} />
        ) : (
          <TopBar icon="close" onIcon={navigation.goBack} />
        )
      }
      footer={
        <Button
          label={label}
          busy={busy}
          disabled={!shownName || photo.busy}
          onPress={save}
        />
      }>
      <View style={styles.photoRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            photo.path || photoId ? 'Change their photo' : 'Add a photo'
          }
          onPress={photo.pick}>
          {photo.path || photoId ? (
            <Print width={92} height={100} tilt={-2}>
              <Photo id={photoId} path={photo.path} />
            </Print>
          ) : (
            <View style={styles.photo}>
              <Text style={[type.small, styles.photoText]}>
                {photo.busy ? 'Opening…' : 'Add a photo'}
              </Text>
            </View>
          )}
        </Pressable>
        {photo.path || photoId ? (
          <Link
            label="Take it out"
            color={colors.inkSoft}
            onPress={() => {
              photo.clear();
              setPhotoId(undefined);
            }}
          />
        ) : (
          <Text style={[type.small, styles.fill]}>
            Optional. You can add one any time.
          </Text>
        )}
      </View>
      <Text accessibilityRole="header" style={type.title}>
        This is a place for
      </Text>
      <LineInput
        accessibilityLabel="Their name"
        autoCapitalize="words"
        maxLength={100}
        onChangeText={setName}
        placeholder="Their name, or what you called them"
        style={[
          styles.name,
          !!name && {fontFamily: fontForWords(name), fontSize: 24},
        ]}
        value={name}
      />
      <Label>
        {shownName || 'They'} {shownName ? 'was' : 'were'} my
      </Label>
      <LineInput
        accessibilityLabel="Relationship"
        autoCapitalize="none"
        maxLength={60}
        onChangeText={setRelationship}
        placeholder="Choose below, or write your own"
        value={relationship}
      />
      <View style={styles.chips}>
        <Chips
          options={RELATIONSHIPS}
          value={relationship.trim()}
          onChange={setRelationship}
        />
      </View>
      <Label>In the app, refer to {shownName || 'them'}</Label>
      <Chips
        options={[
          {value: 'name', label: 'by name'},
          {value: 'she', label: 'she/her'},
          {value: 'he', label: 'he/him'},
          {value: 'they', label: 'they/them'},
        ]}
        value={pronouns}
        onChange={setPronouns}
      />
      <View style={styles.years}>
        <View style={styles.year}>
          <Label>Born (optional)</Label>
          <LineInput
            accessibilityLabel="Year born, optional"
            inputMode="numeric"
            maxLength={4}
            onChangeText={setBorn}
            placeholder="Year"
            value={born}
          />
        </View>
        <View style={styles.year}>
          <Label>Passed (optional)</Label>
          <LineInput
            accessibilityLabel="Year passed, optional"
            inputMode="numeric"
            maxLength={4}
            onChangeText={setPassed}
            placeholder="Year"
            value={passed}
          />
        </View>
      </View>
      <ErrorText>{error}</ErrorText>
      {editing && (
        <Link
          label={`Remove ${editing.name}`}
          color={colors.seal}
          onPress={remove}
          style={styles.remove}
        />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  fill: {flex: 1},
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingVertical: 8,
    paddingLeft: 5,
    marginBottom: 12,
  },
  photo: {
    width: 84,
    height: 100,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.outline,
    backgroundColor: colors.card,
    transform: [{rotate: '-2deg'}],
  },
  photoText: {textAlign: 'center', color: colors.blue},
  name: {marginTop: 8, minHeight: 54},
  chips: {marginTop: 12},
  years: {flexDirection: 'row', gap: 22},
  year: {flex: 1},
  remove: {marginTop: 32, alignSelf: 'flex-start'},
});

export default PersonFormScreen;
