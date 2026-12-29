import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Seal from '../../components/Seal';
import {Button, Screen, TopBar} from '../../components/ui';
import {colors, fonts, shadow, type} from '../../theme/theme';

// Put your name here to sign the letter. While it's empty, only the line shows.
const SIGNED_BY = '';

const PROMISES = [
  'Everything you keep here is encrypted when it’s stored. If our database were ever stolen, it couldn’t be read.',
  'There are no ads, and nothing about you is ever sold.',
  'It’s free. Nothing you save will be locked behind a payment, and you can take all of it with you any time.',
  'No AI will ever pretend to be the person you lost.',
];

// Shown before signing up, and again from "How we keep it safe".
const PrivacyScreen = ({navigation, route}) => {
  const again = route.params?.again;
  return (
    <Screen
      background={colors.paperDeep}
      top={<TopBar icon="back" onIcon={navigation.goBack} />}
      footer={
        !again && (
          <Button
            label="Continue"
            onPress={() => navigation.navigate('Email')}
          />
        )
      }>
      <View style={styles.letter}>
        <Text accessibilityRole="header" style={type.title}>
          This place is private
        </Text>
        {PROMISES.map(promise => (
          <Text key={promise} style={styles.promise}>
            {promise}
          </Text>
        ))}
        <View style={styles.signature}>
          <Seal />
          <Text style={styles.signed}>
            I built this after losing someone too.
            {!!SIGNED_BY && `\n${SIGNED_BY}`}
          </Text>
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  letter: {backgroundColor: colors.card, padding: 22, marginTop: 4, ...shadow},
  promise: {
    fontFamily: fonts.serif,
    fontSize: 16.5,
    lineHeight: 25,
    color: colors.inkSoft,
    marginTop: 12,
  },
  signature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  signed: {
    flex: 1,
    fontFamily: fonts.serifItalic,
    fontSize: 16,
    lineHeight: 23,
    color: colors.inkSoft,
  },
});

export default PrivacyScreen;
