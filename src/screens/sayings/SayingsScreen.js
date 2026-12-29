import React, {useEffect, useState} from 'react';
import {FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import IndexCard, {Saying} from '../../components/IndexCard';
import SavedNote from '../../components/SavedNote';
import {Button, Chips, TopBar} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {LANGUAGES, languageName} from '../../data/words';
import {colors, type} from '../../theme/theme';

const SayingsScreen = ({navigation, route}) => {
  const {store, person, sayings} = useAlbum();
  const [filter, setFilter] = useState('all');
  const saved = route.params?.saved;

  // A new card must be visible, whatever was being filtered.
  useEffect(() => {
    if (saved) {
      setFilter('all');
    }
  }, [saved]);

  if (!person) {
    return null;
  }
  const used = LANGUAGES.filter(l => sayings.some(s => s.language === l.code));
  const active = used.some(l => l.code === filter) ? filter : 'all';
  const shown =
    active === 'all' ? sayings : sayings.filter(s => s.language === active);
  const open = id =>
    navigation.navigate('SayingForm', {personId: person.id, id});

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <TopBar
        large
        title={`Things ${person.name} used to say`}
        action={sayings.length ? 'Add' : null}
        onAction={() => open()}
      />
      {used.length > 1 && (
        <View style={styles.filters}>
          <Chips
            options={[
              {value: 'all', label: 'All'},
              ...used.map(l => ({value: l.code, label: l.label})),
            ]}
            value={active}
            onChange={setFilter}
          />
        </View>
      )}
      <FlatList
        data={shown}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({item}) => (
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Opens this card"
            onPress={() => open(item.id)}>
            <IndexCard title={languageName(item.language)}>
              <Saying saying={item} />
            </IndexCard>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <IndexCard title={person.name} style={styles.blank} />
            <Text style={[type.heading, styles.emptyTitle]}>
              The first card
            </Text>
            <Text style={[type.body, styles.emptyText]}>
              What’s something {person.name} always used to say? Even one line
              is a good start.
            </Text>
            <Button
              label="Write a card"
              onPress={() => open()}
              style={styles.write}
            />
          </View>
        }
      />
      {saved && (
        <SavedNote
          key={saved.at}
          kind="sayings"
          id={saved.id}
          onUndo={saved.isNew ? () => store.remove('sayings', saved.id) : null}
          onDone={() => navigation.setParams({saved: undefined})}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.paper},
  filters: {paddingHorizontal: 22, paddingTop: 4, paddingBottom: 10},
  list: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 90,
    gap: 14,
  },
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  blank: {width: 200, height: 122, transform: [{rotate: '-2deg'}]},
  emptyTitle: {marginTop: 28},
  emptyText: {marginTop: 8, maxWidth: 280, textAlign: 'center'},
  write: {marginTop: 20, width: 180},
});

export default SayingsScreen;
