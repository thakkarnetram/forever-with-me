import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, fontForWords, shadow} from '../theme/theme';

const CORNERS = [
  {
    top: -5,
    left: -5,
    borderTopWidth: 18,
    borderRightWidth: 18,
    borderTopColor: colors.corner,
  },
  {
    top: -5,
    right: -5,
    borderTopWidth: 18,
    borderLeftWidth: 18,
    borderTopColor: colors.corner,
  },
  {
    bottom: -5,
    left: -5,
    borderBottomWidth: 18,
    borderRightWidth: 18,
    borderBottomColor: colors.corner,
  },
  {
    bottom: -5,
    right: -5,
    borderBottomWidth: 18,
    borderLeftWidth: 18,
    borderBottomColor: colors.corner,
  },
];

// A photo print held in album corners.
const Print = ({width, height, tilt = 0, corners = true, style, children}) => (
  <View
    style={[styles.print, {width, transform: [{rotate: `${tilt}deg`}]}, style]}>
    <View style={[styles.picture, {height}]}>{children}</View>
    {corners &&
      CORNERS.map((corner, i) => (
        <View key={i} pointerEvents="none" style={[styles.corner, corner]} />
      ))}
  </View>
);

// Until a person has a photo, their initial.
export const Initial = ({name, size}) => {
  const [first = ''] = name;
  return (
    <View style={styles.initial}>
      <Text
        allowFontScaling={false}
        style={{
          fontFamily: fontForWords(first),
          fontSize: size,
          lineHeight: size * 1.5,
          color: colors.blue,
        }}>
        {first}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  print: {backgroundColor: colors.card, padding: 6, ...shadow},
  picture: {overflow: 'hidden'},
  corner: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderColor: 'transparent',
    borderStyle: 'solid',
  },
  initial: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blueSoft,
  },
});

export default Print;
