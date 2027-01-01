import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {useAlbum} from '../context/AlbumContext';
import {personLine} from '../data/words';
import {colors, fontForWords, type} from '../theme/theme';
import Icon from './Icon';
import {Portrait} from './Photo';
import Print from './Print';
import {Row, Sheet} from './ui';

const PeopleSheet = ({visible, onClose, navigation}) => {
  const {store, people, person} = useAlbum();
  const go = params => {
    onClose();
    navigation.navigate('PersonForm', params);
  };
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text accessibilityRole="header" style={type.heading}>
        Your people
      </Text>
      <ScrollView style={styles.list}>
        {people.map(p => (
          <Row
            key={p.id}
            left={
              <Print
                width={46}
                height={46}
                corners={false}
                style={styles.print}>
                <Portrait person={p} size={22} />
              </Print>
            }
            label={
              <Text
                numberOfLines={1}
                style={[styles.name, {fontFamily: fontForWords(p.name)}]}>
                {p.name}
              </Text>
            }
            detail={personLine(p)}
            right={
              p.id === person?.id && <Icon name="check" color={colors.blue} />
            }
            onPress={() => {
              store.choosePerson(p.id);
              onClose();
            }}
          />
        ))}
        {person && (
          <Row
            label={`Edit ${person.name}`}
            color={colors.blue}
            onPress={() => go({id: person.id})}
          />
        )}
        <Row
          last
          left={
            <View style={styles.plus}>
              <Icon name="plus" size={20} color={colors.blue} />
            </View>
          }
          label="Add someone"
          color={colors.blue}
          onPress={() => go()}
        />
      </ScrollView>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  list: {flexGrow: 0},
  print: {padding: 3},
  name: {fontSize: 19, lineHeight: 29, color: colors.ink},
  plus: {
    width: 46,
    height: 46,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PeopleSheet;
