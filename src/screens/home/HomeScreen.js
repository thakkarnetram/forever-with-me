import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import Icon from '../../components/Icon';
import IndexCard, {Saying} from '../../components/IndexCard';
import PeopleSheet from '../../components/PeopleSheet';
import Photo, {Portrait} from '../../components/Photo';
import Print from '../../components/Print';
import {Link, Row, Screen} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {firstLine, languageName, personLine, shortDate} from '../../data/words';
import {colors, fontForWords, fonts, type} from '../../theme/theme';

const HomeScreen = ({navigation}) => {
  const {person, sayings, memories} = useAlbum();
  const [choosing, setChoosing] = useState(false);
  const [turn, setTurn] = useState(() => Math.floor(Math.random() * 1000));
  if (!person) {
    return null;
  }
  const saying = sayings[turn % sayings.length];
  const add = screen => () =>
    navigation.navigate(screen, {personId: person.id});
  const recent = [
    ...sayings.map(s => ({
      ...s,
      screen: 'SayingForm',
      title: s.text,
      detail: ['Saying', languageName(s.language)],
    })),
    ...memories.map(m => ({
      ...m,
      screen: 'MemoryForm',
      title: firstLine(m.text).title || m.place || 'A photo',
      detail: [m.photoId ? 'Photo' : 'Memory', shortDate(m.date)],
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  return (
    <Screen
      edges={['top']}
      top={
        <View style={styles.top}>
          <Link
            label="You"
            color={colors.inkSoft}
            onPress={() => navigation.navigate('You')}
          />
        </View>
      }>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${person.name}. Change person`}
        onPress={() => setChoosing(true)}
        style={styles.person}>
        <Print width={92} height={100} tilt={-2}>
          <Portrait person={person} size={44} />
        </Print>
        <View style={styles.who}>
          <View style={styles.nameRow}>
            <Text
              adjustsFontSizeToFit
              numberOfLines={2}
              style={[
                styles.name,
                fontForWords(person.name) !== fonts.serif && {
                  fontFamily: fontForWords(person.name),
                  lineHeight: 58,
                },
              ]}>
              {person.name}
            </Text>
            <Icon name="down" size={18} color={colors.blue} />
          </View>
          <Text style={type.small}>{personLine(person)}</Text>
        </View>
      </Pressable>

      {saying ? (
        <IndexCard
          title={`Something ${person.name} used to say`}
          style={styles.card}
          right={
            sayings.length > 1 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Show another"
                hitSlop={14}
                onPress={() => setTurn(turn + 1)}>
                <Icon name="again" size={18} color={colors.blue} />
              </Pressable>
            )
          }>
          <Saying saying={saying} />
        </IndexCard>
      ) : (
        <IndexCard title={person.name} style={styles.card}>
          <Text style={styles.prompt}>
            What’s something {person.name} always used to say? Even one line is
            a good start.
          </Text>
        </IndexCard>
      )}
      <View style={styles.add}>
        <Link label="+ Saying" onPress={add('SayingForm')} />
        <Link label="+ Photo" onPress={add('MemoryForm')} />
        <Link label="+ Letter" onPress={add('Letter')} />
      </View>

      {recent.length > 0 && (
        <>
          <Text accessibilityRole="header" style={styles.recent}>
            Recently added
          </Text>
          {recent.map((item, i) => (
            <Row
              key={item.id}
              left={
                item.photoId && (
                  <Print
                    width={46}
                    height={40}
                    corners={false}
                    style={styles.thumb}>
                    <Photo id={item.photoId} />
                  </Print>
                )
              }
              label={
                <Text
                  numberOfLines={1}
                  style={[
                    type.item,
                    {fontFamily: fontForWords(item.title), lineHeight: 27},
                  ]}>
                  {item.title}
                </Text>
              }
              detail={item.detail.filter(Boolean).join(' · ')}
              last={i === recent.length - 1}
              onPress={() =>
                navigation.navigate(item.screen, {
                  personId: person.id,
                  id: item.id,
                })
              }
            />
          ))}
        </>
      )}
      <PeopleSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        navigation={navigation}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  top: {
    height: 52,
    paddingHorizontal: 22,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  person: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 18,
    paddingTop: 6,
    paddingLeft: 5,
  },
  who: {flex: 1, paddingBottom: 2},
  nameRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  name: {
    flexShrink: 1,
    fontFamily: fonts.serifLight,
    fontSize: 40,
    lineHeight: 48,
    color: colors.ink,
  },
  card: {marginTop: 26},
  prompt: {
    fontFamily: fonts.serifItalic,
    fontSize: 17,
    lineHeight: 26,
    color: colors.inkSoft,
  },
  add: {flexDirection: 'row', gap: 24, marginTop: 18},
  thumb: {padding: 3},
  recent: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    color: colors.ink,
    marginTop: 28,
  },
});

export default HomeScreen;
