import React, {useState} from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {ErrorText, Link, Sheet} from '../../components/ui';
import {HELPLINES} from '../../data/helplines';
import {fonts, night, type} from '../../theme/theme';

const HelpSheet = ({visible, onClose}) => {
  const [error, setError] = useState('');
  const open = (url, failed) => {
    setError('');
    Linking.openURL(url).catch(() => setError(failed));
  };
  return (
    <Sheet night visible={visible} onClose={onClose}>
      <ScrollView style={styles.list}>
        <Text accessibilityRole="header" style={[type.heading, styles.ink]}>
          You don’t have to carry this alone.
        </Text>
        <Text style={[type.body, styles.soft, styles.intro]}>
          Free and confidential. You don’t need to be in crisis to call.
        </Text>
        {HELPLINES.map(({place, lines}) => (
          <View key={place}>
            <Text style={styles.place}>{place}</Text>
            {lines.map(({name, detail, number}) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={`Call ${name}, ${detail}, ${number}`}
                onPress={() =>
                  open(
                    `tel:${number.replace(/ /g, '')}`,
                    `This device can’t make calls. The number is ${number}.`,
                  )
                }
                style={styles.row}>
                <View style={styles.fill}>
                  <Text style={[type.item, styles.ink]}>{name}</Text>
                  <Text style={[type.small, styles.soft]}>{detail}</Text>
                </View>
                <Text style={styles.number}>{number}</Text>
              </Pressable>
            ))}
          </View>
        ))}
        <Link
          label="Find a helpline somewhere else"
          color={night.blue}
          onPress={() =>
            open(
              'https://findahelpline.com',
              'This couldn’t be opened. The address is findahelpline.com.',
            )
          }
          style={styles.more}
        />
        <ErrorText color={night.ink}>{error}</ErrorText>
        <Text style={[type.small, styles.soft, styles.urgent]}>
          In immediate danger? Call your local emergency number.
        </Text>
      </ScrollView>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  list: {flexGrow: 0},
  fill: {flex: 1},
  ink: {color: night.ink},
  soft: {color: night.inkSoft},
  intro: {marginTop: 6},
  place: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: night.blue,
    marginTop: 20,
  },
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: night.line,
  },
  number: {fontFamily: fonts.sansBold, fontSize: 17, color: night.blue},
  more: {marginTop: 18},
  urgent: {marginTop: 16},
});

export default HelpSheet;
