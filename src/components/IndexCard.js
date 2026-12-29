import React, {useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, fontForWords, fonts, shadow, type} from '../theme/theme';

const HEADER = 34;
const LINE = 26;

const IndexCard = ({title, right, style, children}) => {
  const [height, setHeight] = useState(0);
  const lines = Math.max(0, Math.floor((height - HEADER) / LINE));
  return (
    <View
      style={[styles.card, style]}
      onLayout={e => setHeight(e.nativeEvent.layout.height)}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={styles.rule} />
        {Array.from({length: lines}, (_, i) => (
          <View key={i} style={[styles.line, {top: HEADER + LINE * (i + 1)}]} />
        ))}
      </View>
      <View style={styles.header}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        {right}
      </View>
      {children}
    </View>
  );
};

export const Saying = ({saying, numberOfLines}) => (
  <>
    <Text
      numberOfLines={numberOfLines}
      style={[styles.words, {fontFamily: fontForWords(saying.text)}]}>
      {saying.text}
    </Text>
    {!!saying.meaning && <Text style={styles.meaning}>{saying.meaning}</Text>}
    {!!saying.context && <Text style={styles.when}>{saying.context}</Text>}
  </>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingBottom: 14,
    ...shadow,
  },
  rule: {
    position: 'absolute',
    top: HEADER,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.cardRule,
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.cardLine,
  },
  header: {
    minHeight: HEADER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {...type.small, flexShrink: 1},
  words: {fontSize: 19.5, lineHeight: 31, color: colors.ink},
  meaning: {
    fontFamily: fonts.serifItalic,
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
    marginTop: 2,
  },
  when: {...type.small, marginTop: 8},
});

export default IndexCard;
