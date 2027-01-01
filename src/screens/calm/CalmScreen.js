import React, {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Link} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {fontForWords, fonts, night, type} from '../../theme/theme';
import HelpSheet from './HelpSheet';

const BREATH = 8000; // 4 seconds in, 4 out
// Time through one breath, and how full it is at each point.
const TIMES = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const FULL = [0, 0.15, 0.5, 0.85, 1, 0.85, 0.5, 0.15, 0];
const between = (from, to) => FULL.map(f => from + f * (to - from));

const Glow = () => (
  <Svg width={280} height={280} viewBox="0 0 100 100">
    <Defs>
      <RadialGradient id="glow">
        <Stop offset="0" stopColor={night.flame} stopOpacity="0.38" />
        <Stop offset="0.5" stopColor={night.flame} stopOpacity="0.1" />
        <Stop offset="1" stopColor={night.flame} stopOpacity="0" />
      </RadialGradient>
    </Defs>
    <Circle cx="50" cy="50" r="50" fill="url(#glow)" />
  </Svg>
);

const Candle = () => (
  <Svg width={52} height={130} viewBox="0 0 60 150">
    <Defs>
      <RadialGradient id="flame" cx="0.5" cy="0.7" r="0.6">
        <Stop offset="0" stopColor="#FFF6DE" />
        <Stop offset="0.45" stopColor="#F6CB79" />
        <Stop offset="1" stopColor="#D98A3A" />
      </RadialGradient>
    </Defs>
    <Path
      d="M30 8c9 14 13 22 13 31a13 13 0 0 1-26 0c0-9 4-17 13-31z"
      fill="url(#flame)"
    />
    <Path
      d="M30 26c4 6 6 10 6 14a6 6 0 0 1-12 0c0-4 2-8 6-14z"
      fill="#FFF8E6"
      opacity="0.85"
    />
    <Path d="M30 52v8" stroke="#2A2A33" strokeWidth="2" />
    <Rect x="16" y="60" width="28" height="88" rx="3" fill="#ECE6D8" />
  </Svg>
);

const CalmScreen = ({navigation}) => {
  const {person, sayings} = useAlbum();
  const [turn, setTurn] = useState(() => Math.floor(Math.random() * 1000));
  const [still, setStill] = useState(false);
  const [helping, setHelping] = useState(false);
  const time = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill);
  }, []);

  // Breathes only while this page is open.
  useEffect(() => {
    const breathing = Animated.loop(
      Animated.timing(time, {
        toValue: 1,
        duration: BREATH,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const start = () => {
      time.setValue(0);
      breathing.start();
    };
    start();
    const stops = [
      navigation.addListener('focus', () => {
        setTurn(t => t + 1);
        start();
      }),
      navigation.addListener('blur', () => breathing.stop()),
    ];
    return () => {
      breathing.stop();
      stops.forEach(stop => stop());
    };
  }, [navigation, time]);

  const saying = sayings[turn % sayings.length];
  const fade = values =>
    time.interpolate({
      inputRange: [0, 0.08, 0.42, 0.5, 0.58, 0.92, 1],
      outputRange: values,
    });

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.middle}>
        <View
          accessible
          accessibilityLabel="A candle to breathe with. Four seconds in, four seconds out."
          style={styles.candle}>
          <Animated.View
            style={[
              styles.glow,
              !still && {
                opacity: time.interpolate({
                  inputRange: TIMES,
                  outputRange: between(0.5, 1),
                }),
                transform: [
                  {
                    scale: time.interpolate({
                      inputRange: TIMES,
                      outputRange: between(0.72, 1.12),
                    }),
                  },
                ],
              },
            ]}>
            <Glow />
          </Animated.View>
          <Candle />
        </View>
        <View
          importantForAccessibility="no-hide-descendants"
          style={styles.breath}>
          <Animated.Text
            style={[styles.breathe, {opacity: fade([0, 1, 1, 0, 0, 0, 0])}]}>
            Breathe in
          </Animated.Text>
          <Animated.Text
            style={[
              styles.breathe,
              styles.out,
              {opacity: fade([0, 0, 0, 0, 1, 1, 0])},
            ]}>
            Breathe out
          </Animated.Text>
        </View>
        {person && saying && (
          <View style={styles.saying}>
            <Text style={[type.small, {color: night.inkSoft}]}>
              {person.name} used to say
            </Text>
            <Text
              numberOfLines={4}
              style={[
                styles.words,
                fontForWords(saying.text) !== fonts.serif && {
                  fontFamily: fontForWords(saying.text),
                },
              ]}>
              {saying.text}
            </Text>
          </View>
        )}
      </View>
      <Link
        label="Talk to someone"
        color={night.blue}
        onPress={() => setHelping(true)}
        style={styles.help}
      />
      <HelpSheet visible={helping} onClose={() => setHelping(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: night.paper},
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  candle: {
    width: 280,
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {position: 'absolute', top: -40},
  breath: {alignSelf: 'stretch'},
  breathe: {
    fontFamily: fonts.serif,
    fontSize: 21,
    lineHeight: 30,
    color: night.ink,
    textAlign: 'center',
  },
  out: {position: 'absolute', left: 0, right: 0},
  saying: {alignItems: 'center', marginTop: 34, gap: 4},
  words: {
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    lineHeight: 32,
    color: night.ink,
    textAlign: 'center',
  },
  help: {alignSelf: 'center', paddingVertical: 16},
});

export default CalmScreen;
