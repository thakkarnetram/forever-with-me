import React, {useRef, useState} from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import IndexCard from '../../components/IndexCard';
import Photo, {PhotoViewer, usePhotoPick} from '../../components/Photo';
import Print from '../../components/Print';
import {
  Chips,
  ErrorText,
  Label,
  LineInput,
  Link,
  Screen,
  TopBar,
} from '../../components/ui';
import useLeaveGuard from '../../components/useLeaveGuard';
import {useAlbum} from '../../context/AlbumContext';
import {MONTHS} from '../../data/words';
import {colors, fontForWords, type} from '../../theme/theme';

const MONTH_OPTIONS = MONTHS.map((name, i) => ({
  value: String(i + 1).padStart(2, '0'),
  label: name.slice(0, 3),
}));

const MemoryFormScreen = ({navigation, route}) => {
  const {store} = useAlbum();
  const {personId, id} = route.params;
  const person = store.get('lovedOnes', personId);
  const editing = store.get('memories', id);
  const start = useRef({
    text: editing?.text || '',
    year: editing?.date?.slice(0, 4) || '',
    month: editing?.date?.slice(5, 7) || '',
    place: editing?.place || '',
    photoId: editing?.photoId,
  }).current;
  const [values, setValues] = useState(start);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [shape, setShape] = useState(4 / 3);
  const photo = usePhotoPick(setError);
  const set = field => value => setValues(v => ({...v, [field]: value}));
  const changed =
    !!photo.path || Object.keys(start).some(key => values[key] !== start[key]);
  const finished = useLeaveGuard(
    navigation,
    changed,
    'What you’ve added here will be lost.',
  );

  if (!person) {
    return null;
  }
  const shown = photo.path || values.photoId;
  const text = values.text.trim();

  const save = async () => {
    const {year, month} = values;
    if (
      year &&
      (!/^\d{4}$/.test(year) || Number(year) > new Date().getFullYear())
    ) {
      return setError('Please write the year with 4 digits, like 1984.');
    }
    setBusy(true);
    try {
      const record = await store.save(
        'memories',
        {
          id: editing?.id,
          lovedOneId: personId,
          photoId: values.photoId,
          text,
          date: year ? [year, month].filter(Boolean).join('-') : undefined,
          place: values.place.trim(),
        },
        photo.path,
      );
      finished.current = true;
      navigation.popTo('Tabs', {
        screen: 'Album',
        params: {saved: {id: record.id, isNew: !editing, at: Date.now()}},
      });
    } catch {
      setError('This couldn’t be saved on your phone. Is its storage full?');
      setBusy(false);
    }
  };

  const takeOut = () => {
    photo.clear();
    set('photoId')(undefined);
  };

  const remove = () =>
    Alert.alert(
      'Delete this memory?',
      values.photoId
        ? 'The photo here and its story will be gone for good. The original in your gallery isn’t touched.'
        : 'It can’t be undone.',
      [
        {text: 'Keep it', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            finished.current = true;
            store.remove('memories', editing.id);
            navigation.goBack();
          },
        },
      ],
    );

  return (
    <Screen
      top={
        <TopBar
          icon="close"
          onIcon={navigation.goBack}
          title={editing ? 'In the album' : 'New in the album'}
          action="Save"
          actionDisabled={busy || photo.busy || !(shown || text)}
          onAction={save}
        />
      }>
      {shown ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="See the whole photo"
            onPress={() => setViewing(true)}
            style={styles.print}>
            <Print width="100%" height={undefined}>
              <View style={{aspectRatio: Math.max(shape, 0.8)}}>
                <Photo
                  id={values.photoId}
                  path={photo.path}
                  onShape={setShape}
                />
              </View>
            </Print>
          </Pressable>
          <View style={styles.links}>
            <Link
              label={photo.busy ? 'Opening…' : 'Change photo'}
              disabled={photo.busy}
              onPress={photo.pick}
            />
            <Link
              label="Take it out"
              color={colors.inkSoft}
              onPress={takeOut}
            />
          </View>
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a photo"
          onPress={photo.pick}
          style={styles.add}>
          <Text style={type.link}>
            {photo.busy ? 'Opening…' : 'Add a photo'}
          </Text>
          <Text style={type.small}>Or only write, if there isn’t one.</Text>
        </Pressable>
      )}
      <ErrorText>{error}</ErrorText>

      <IndexCard
        title={shown ? 'On the back' : 'The memory'}
        style={styles.card}>
        <TextInput
          accessibilityLabel="The story"
          maxLength={4000}
          multiline
          onChangeText={set('text')}
          placeholder="Who was there? What happened next?"
          placeholderTextColor={colors.outline}
          scrollEnabled={false}
          selectionColor={colors.blue}
          style={[styles.words, {fontFamily: fontForWords(values.text)}]}
          value={values.text}
        />
      </IndexCard>
      <Label>Year (optional)</Label>
      <LineInput
        accessibilityLabel="Year, optional"
        inputMode="numeric"
        maxLength={4}
        onChangeText={set('year')}
        placeholder="A guess is fine"
        value={values.year}
      />
      {values.year.length === 4 && (
        <View style={styles.months}>
          <Chips
            options={MONTH_OPTIONS}
            value={values.month}
            onChange={m => set('month')(m === values.month ? '' : m)}
          />
        </View>
      )}
      <Label>Place (optional)</Label>
      <LineInput
        accessibilityLabel="Place, optional"
        maxLength={100}
        onChangeText={set('place')}
        value={values.place}
      />
      <Text style={[type.small, styles.hint]}>
        We keep a smaller copy of the photo, without its location details. Keep
        the original in your gallery too.
      </Text>
      {editing && (
        <Link
          label="Delete this memory"
          color={colors.seal}
          onPress={remove}
          style={styles.remove}
        />
      )}
      <PhotoViewer
        visible={viewing}
        onClose={() => setViewing(false)}
        id={values.photoId}
        path={photo.path}
        label={text || `A photo of ${person.name}`}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  print: {marginTop: 10, marginHorizontal: 5},
  links: {flexDirection: 'row', gap: 24, marginTop: 16},
  add: {
    height: 150,
    marginTop: 8,
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.outline,
    backgroundColor: colors.card,
  },
  card: {minHeight: 140, marginTop: 20},
  words: {
    flexGrow: 1,
    fontSize: 18,
    lineHeight: 28,
    color: colors.ink,
    padding: 0,
    minHeight: 84,
    textAlignVertical: 'top',
  },
  months: {marginTop: 12},
  hint: {marginTop: 20},
  remove: {marginTop: 28, alignSelf: 'flex-start'},
});

export default MemoryFormScreen;
