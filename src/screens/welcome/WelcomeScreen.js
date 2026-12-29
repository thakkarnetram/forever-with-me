import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Print from '../../components/Print';
import Scene from '../../components/Scene';
import {Button, Screen} from '../../components/ui';
import {type} from '../../theme/theme';

const WelcomeScreen = ({navigation}) => (
  <Screen
    footer={
      <>
        <Button label="Begin" onPress={() => navigation.navigate('Intro')} />
        <Button
          kind="quiet"
          label="I already have an account"
          onPress={() => navigation.navigate('Email')}
        />
      </>
    }>
    <View accessible={false} style={styles.photos}>
      <Print width={172} height={196} tilt={-2} style={styles.first}>
        <Scene name="family" />
      </Print>
      <Print width={128} height={120} tilt={1.5} style={styles.second}>
        <Scene name="window" />
      </Print>
      <Print width={124} height={104} tilt={-1} style={styles.third}>
        <Scene name="sea" />
      </Print>
    </View>
    <Text accessibilityRole="header" style={type.hero}>
      Some memories deserve a place to stay.
    </Text>
    <Text style={[type.body, styles.text]}>
      Keep their words, their photos, and what you still want to tell them.
    </Text>
  </Screen>
);

const styles = StyleSheet.create({
  photos: {
    width: 308,
    height: 300,
    marginTop: 20,
    marginBottom: 18,
    alignSelf: 'center',
  },
  first: {position: 'absolute', left: 6, top: 30},
  second: {position: 'absolute', right: 6, top: 6},
  third: {position: 'absolute', right: 16, top: 160},
  text: {marginTop: 10},
});

export default WelcomeScreen;
