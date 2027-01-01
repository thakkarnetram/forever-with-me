import React, {useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import IndexCard, {Saying} from '../../components/IndexCard';
import Print from '../../components/Print';
import Scene from '../../components/Scene';
import {Button, Link, Screen} from '../../components/ui';
import {colors, fonts, shadow, type} from '../../theme/theme';

const PAGES = [
  {
    title: 'Keep the things they used to say',
    text: 'In their words and their language, with a note on when they’d say it.',
    picture: (
      <>
        <IndexCard
          title="Kamla"
          right={<Text style={type.small}>Gujarati</Text>}
          style={{transform: [{rotate: '-1deg'}], marginRight: 14}}>
          <Saying
            saying={{
              text: 'ચિંતા ના કર, બધું સારું થઈ જશે.',
              meaning: 'Don’t worry, it will all be fine.',
              context: 'When I was worried',
            }}
          />
        </IndexCard>
        <IndexCard
          title="Kamla"
          right={<Text style={type.small}>English</Text>}
          style={{
            transform: [{rotate: '0.8deg'}],
            marginLeft: 30,
            marginTop: 16,
          }}>
          <Saying saying={{text: 'Call me when you reach.'}} />
        </IndexCard>
      </>
    ),
  },
  {
    title: 'Keep their photos, and the stories behind them',
    text: 'Write on the back of each one: who was there, where it was, what happened next.',
    picture: (
      <Print width={220} height={200} tilt={-1.5} style={{alignSelf: 'center'}}>
        <Scene name="window" />
      </Print>
    ),
  },
  {
    title: 'Tell them what you still want to say',
    text: 'Write a letter whenever you need to. It’s private, and never shared.',
    picture: (
      <View style={{backgroundColor: colors.card, padding: 22, ...shadow}}>
        <Text
          style={{
            fontFamily: fonts.serif,
            fontSize: 18,
            lineHeight: 30,
            color: colors.ink,
          }}>
          Dear Kamla,{'\n\n'}I made your dal today. It wasn’t the same, but the
          house smelled like Sunday mornings again.
        </Text>
      </View>
    ),
  },
];

const IntroScreen = ({navigation}) => {
  const [index, setIndex] = useState(0);
  const page = PAGES[index];
  const finish = () => navigation.navigate('Privacy');
  const next = () =>
    index < PAGES.length - 1 ? setIndex(index + 1) : finish();
  return (
    <Screen
      top={
        <View style={styles.top}>
          <Link label="Skip" color={colors.inkSoft} onPress={finish} />
        </View>
      }
      footer={
        <View style={styles.footer}>
          <View
            accessibilityLabel={`Page ${index + 1} of ${PAGES.length}`}
            accessible
            style={styles.dots}>
            {PAGES.map((_, i) => (
              <View key={i} style={[styles.dot, i === index && styles.dotOn]} />
            ))}
          </View>
          <Button label="Next" onPress={next} style={styles.next} />
        </View>
      }>
      <View style={styles.picture}>{page.picture}</View>
      <Text accessibilityRole="header" style={type.title}>
        {page.title}
      </Text>
      <Text style={[type.body, styles.text]}>{page.text}</Text>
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
  picture: {
    minHeight: 300,
    justifyContent: 'center',
    paddingVertical: 14,
    marginBottom: 14,
  },
  text: {marginTop: 8},
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dots: {flexDirection: 'row', gap: 6},
  dot: {width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBC9C1'},
  dotOn: {width: 18, backgroundColor: colors.blue},
  next: {width: 116},
});

export default IntroScreen;
