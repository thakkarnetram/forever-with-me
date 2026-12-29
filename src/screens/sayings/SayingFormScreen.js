import React, {useEffect, useRef, useState} from 'react';
import {Alert, StyleSheet, Text, TextInput} from 'react-native';
import IndexCard from '../../components/IndexCard';
import {
  Chips,
  ErrorText,
  Label,
  LineInput,
  Link,
  Screen,
  TopBar,
} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {LANGUAGES, refer} from '../../data/words';
import {colors, fontForWords, fonts, type} from '../../theme/theme';

const FIELDS = ['text', 'language', 'meaning', 'context'];

const SayingFormScreen = ({navigation, route}) => {
  const {store} = useAlbum();
  const {personId, id} = route.params;
  const person = store.get('lovedOnes', personId);
  const editing = store.get('sayings', id);
  const start = useRef(
    Object.fromEntries(FIELDS.map(field => [field, editing?.[field] || ''])),
  ).current;
  const [values, setValues] = useState(start);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const finished = useRef(false);
  const set = field => value => setValues(v => ({...v, [field]: value}));
  const changed = FIELDS.some(field => values[field] !== start[field]);

  // Never lose something half written to a stray back press.
  useEffect(
    () =>
      navigation.addListener('beforeRemove', event => {
        if (finished.current || !changed) {
          return;
        }
        event.preventDefault();
        Alert.alert(
          'Leave without saving?',
          'What you’ve written on this card will be lost.',
          [
            {text: 'Keep writing', style: 'cancel'},
            {
              text: 'Leave',
              style: 'destructive',
              onPress: () => navigation.dispatch(event.data.action),
            },
          ],
        );
      }),
    [navigation, changed],
  );

  if (!person) {
    return null;
  }
  const who = refer(person);

  const save = async () => {
    setBusy(true);
    try {
      const record = await store.save('sayings', {
        id: editing?.id,
        lovedOneId: personId,
        text: values.text.trim(),
        language: values.language,
        meaning: values.meaning.trim(),
        context: values.context.trim(),
      });
      finished.current = true;
      navigation.popTo('Tabs', {
        screen: 'Sayings',
        params: {saved: {id: record.id, isNew: !editing, at: Date.now()}},
      });
    } catch {
      setError('This couldn’t be saved on your phone. Is its storage full?');
      setBusy(false);
    }
  };

  const remove = () =>
    Alert.alert('Delete this card?', 'It can’t be undone.', [
      {text: 'Keep it', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          finished.current = true;
          store.remove('sayings', editing.id);
          navigation.goBack();
        },
      },
    ]);

  return (
    <Screen
      top={
        <TopBar
          icon="close"
          onIcon={navigation.goBack}
          title={editing ? 'Edit card' : 'New card'}
          action="Save"
          actionDisabled={busy || !values.text.trim()}
          onAction={save}
        />
      }>
      <IndexCard title={`What did ${who} say?`} style={styles.card}>
        <TextInput
          accessibilityLabel={`What did ${who} say?`}
          autoFocus={!editing}
          maxLength={2000}
          multiline
          onChangeText={set('text')}
          scrollEnabled={false}
          selectionColor={colors.blue}
          style={[styles.words, {fontFamily: fontForWords(values.text)}]}
          value={values.text}
        />
      </IndexCard>
      <ErrorText>{error}</ErrorText>
      <Text style={[type.small, styles.hint]}>
        Write it the way {who} said it. Spelling doesn’t matter.
      </Text>
      <Label>Said in</Label>
      <Chips
        options={LANGUAGES.map(l => ({value: l.code, label: l.label}))}
        value={values.language}
        onChange={code => set('language')(code === values.language ? '' : code)}
      />
      <Label>What it means (optional)</Label>
      <LineInput
        accessibilityLabel="What it means, optional"
        maxLength={2000}
        multiline
        onChangeText={set('meaning')}
        style={{fontFamily: fonts.serifItalic}}
        value={values.meaning}
      />
      <Label>When would {who} say it? (optional)</Label>
      <LineInput
        accessibilityLabel={`When would ${who} say it? Optional`}
        maxLength={500}
        multiline
        onChangeText={set('context')}
        value={values.context}
      />
      {editing && (
        <Link
          label="Delete this card"
          color={colors.seal}
          onPress={remove}
          style={styles.remove}
        />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  card: {minHeight: 150, marginTop: 6},
  words: {
    flexGrow: 1,
    fontSize: 20,
    lineHeight: 31,
    color: colors.ink,
    padding: 0,
    minHeight: 92,
    textAlignVertical: 'top',
  },
  hint: {marginTop: 10},
  remove: {marginTop: 32, alignSelf: 'flex-start'},
});

export default SayingFormScreen;
