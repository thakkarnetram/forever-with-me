import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, type} from '../theme/theme';
import Icon from './Icon';

// The one sign for "private".
const Seal = ({small}) => (
  <View style={[styles.seal, small && styles.small]}>
    {!small && <Icon name="lock" size={19} color="rgba(255,236,230,0.9)" />}
  </View>
);

export const PrivateNote = ({children}) => (
  <View style={styles.note}>
    <Seal small />
    <Text style={styles.noteText}>{children}</Text>
  </View>
);

const styles = StyleSheet.create({
  seal: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 3,
    borderColor: '#8A2823',
    backgroundColor: colors.seal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {width: 16, height: 16, borderRadius: 8, borderWidth: 2},
  note: {flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 14},
  noteText: {...type.small, color: colors.inkSoft, flex: 1},
});

export default Seal;
