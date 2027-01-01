import React from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Photo from '../../components/Photo';
import Print from '../../components/Print';
import SavedNote from '../../components/SavedNote';
import {Button, TopBar} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {albumRows} from '../../data/album';
import {firstLine, shortDate} from '../../data/words';
import {colors, fontForWords, fonts, shadow, type} from '../../theme/theme';

const Item = ({memory, onPress}) => {
  const {title} = firstLine(memory.text);
  const when = shortDate(memory.date);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        memory.photoId
          ? ['Photo', title, when].filter(Boolean).join(', ')
          : undefined
      }
      onPress={onPress}
      style={styles.item}>
      {memory.photoId ? (
        <Print width="100%" height={112}>
          <Photo id={memory.photoId} />
        </Print>
      ) : (
        <View style={styles.note}>
          <Text
            numberOfLines={5}
            style={[
              styles.noteText,
              fontForWords(memory.text) !== fonts.serif && {
                fontFamily: fontForWords(memory.text),
              },
            ]}>
            {memory.text}
          </Text>
          {!!when && <Text style={type.small}>{when}</Text>}
        </View>
      )}
      {!!memory.photoId && !!title && (
        <Text
          numberOfLines={1}
          style={[styles.caption, {fontFamily: fontForWords(title)}]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const AlbumScreen = ({navigation, route}) => {
  const {store, person, memories} = useAlbum();
  const saved = route.params?.saved;
  if (!person) {
    return null;
  }
  const open = id =>
    navigation.navigate('MemoryForm', {personId: person.id, id});

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <TopBar
        large
        title={`${person.name}’s album`}
        action={memories.length ? 'Add' : null}
        onAction={() => open()}
      />
      <FlatList
        data={albumRows(memories)}
        keyExtractor={row => row.key}
        contentContainerStyle={styles.list}
        renderItem={({item: row}) =>
          row.title ? (
            <Text accessibilityRole="header" style={styles.year}>
              {row.title}
            </Text>
          ) : (
            <View style={styles.row}>
              {row.items.map(memory => (
                <Item
                  key={memory.id}
                  memory={memory}
                  onPress={() => open(memory.id)}
                />
              ))}
              {row.items.length === 1 && <View style={styles.item} />}
            </View>
          )
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Print width={170} height={150} tilt={-2}>
              <View style={styles.blank} />
            </Print>
            <Text style={[type.heading, styles.emptyTitle]}>
              The first page
            </Text>
            <Text style={[type.body, styles.emptyText]}>
              Add a photo of {person.name} and the story behind it. Or write
              down a memory that has no photo.
            </Text>
            <Button
              label="Add to the album"
              onPress={() => open()}
              style={styles.add}
            />
          </View>
        }
      />
      {saved && (
        <SavedNote
          key={saved.at}
          kind="memories"
          id={saved.id}
          onUndo={saved.isNew ? () => store.remove('memories', saved.id) : null}
          onDone={() => navigation.setParams({saved: undefined})}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.paper},
  list: {flexGrow: 1, paddingHorizontal: 22, paddingBottom: 90},
  year: {
    fontFamily: fonts.sansBold,
    fontSize: 14.5,
    color: colors.ink,
    marginTop: 10,
    marginBottom: 14,
  },
  row: {flexDirection: 'row', gap: 18, marginBottom: 20},
  item: {flex: 1},
  caption: {
    fontSize: 14.5,
    lineHeight: 23,
    color: colors.inkSoft,
    textAlign: 'center',
    marginTop: 9,
  },
  note: {
    minHeight: 124,
    padding: 14,
    gap: 8,
    backgroundColor: colors.card,
    ...shadow,
  },
  noteText: {
    fontFamily: fonts.serifItalic,
    fontSize: 15.5,
    lineHeight: 23,
    color: colors.ink,
  },
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  blank: {flex: 1, backgroundColor: colors.paperDeep},
  emptyTitle: {marginTop: 28},
  emptyText: {marginTop: 8, maxWidth: 290, textAlign: 'center'},
  add: {marginTop: 20, width: 200},
});

export default AlbumScreen;
