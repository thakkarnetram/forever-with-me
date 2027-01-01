import React, {useState} from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {PrivateNote} from '../../components/Seal';
import {Button, Chips, TopBar} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {firstLine, letterDate} from '../../data/words';
import {colors, fontForWords, type} from '../../theme/theme';

const LettersScreen = ({navigation}) => {
  const {person, letters, ownLetters} = useAlbum();
  const [to, setTo] = useState('them');
  if (!person) {
    return null;
  }
  const mine = to === 'me';
  const shown = mine ? ownLetters : letters;
  const open = id =>
    navigation.navigate('Letter', {personId: mine ? undefined : person.id, id});

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <TopBar
        large
        title="Letters"
        action={shown.length ? 'Write' : null}
        onAction={() => open()}
      />
      <View style={styles.head}>
        <Chips
          options={[
            {value: 'them', label: `To ${person.name}`},
            {value: 'me', label: 'To myself'},
          ]}
          value={to}
          onChange={setTo}
        />
        <PrivateNote>Private and encrypted. Never shared.</PrivateNote>
      </View>
      <FlatList
        data={shown}
        keyExtractor={letter => letter.id}
        contentContainerStyle={styles.list}
        renderItem={({item}) => {
          const {title, rest} = firstLine(item.text);
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => open(item.id)}
              style={styles.letter}>
              <Text style={type.small}>{letterDate(item.createdAt)}</Text>
              <Text
                numberOfLines={1}
                style={[styles.title, {fontFamily: fontForWords(title)}]}>
                {title}
              </Text>
              {!!rest && (
                <Text numberOfLines={2} style={type.body}>
                  {rest}
                </Text>
              )}
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={type.heading}>
              {mine ? 'A page for yourself' : 'What you still want to say'}
            </Text>
            <Text style={[type.body, styles.emptyText]}>
              {mine
                ? 'Write about today, or how it feels. No one is waiting to read it.'
                : `Tell ${person.name} about your day, or the thing you never got to say.`}
            </Text>
            <Button
              label="Write a letter"
              onPress={() => open()}
              style={styles.write}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.paper},
  head: {paddingHorizontal: 22, paddingTop: 4, paddingBottom: 8},
  list: {flexGrow: 1, paddingHorizontal: 22, paddingBottom: 30},
  letter: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  title: {fontSize: 19, lineHeight: 30, color: colors.ink, marginTop: 2},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  emptyText: {marginTop: 8, maxWidth: 290, textAlign: 'center'},
  write: {marginTop: 20, width: 180},
});

export default LettersScreen;
