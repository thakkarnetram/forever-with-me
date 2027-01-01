import React from 'react';
import {Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, fonts, night} from '../theme/theme';

const TabBar = ({state, navigation}) => {
  const {bottom} = useSafeAreaInsets();
  const dark = state.routes[state.index].name === 'Calm';
  return (
    <View
      style={[styles.bar, dark && styles.barNight, {paddingBottom: bottom}]}>
      {dark && <StatusBar barStyle="light-content" />}
      {state.routes.map((route, i) => {
        const on = i === state.index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{selected: on}}
            onPress={() => navigation.navigate(route.name)}
            style={styles.tab}>
            <View
              style={[
                styles.dot,
                on && styles.dotOn,
                on && dark && styles.dotNight,
              ]}
            />
            <Text
              style={[
                styles.label,
                dark && {color: night.inkFaint},
                on && styles.labelOn,
                on && dark && {color: night.ink},
              ]}>
              {route.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  barNight: {backgroundColor: night.paper, borderTopColor: night.line},
  dotNight: {backgroundColor: night.blue},
  tab: {flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center'},
  dot: {position: 'absolute', top: -3, width: 5, height: 5, borderRadius: 3},
  dotOn: {backgroundColor: colors.blue},
  label: {fontFamily: fonts.sans, fontSize: 15, color: colors.inkFaint},
  labelOn: {fontFamily: fonts.sansBold, color: colors.ink},
});

export default TabBar;
