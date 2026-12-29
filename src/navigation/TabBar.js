import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, fonts} from '../theme/theme';

const TabBar = ({state, navigation}) => {
  const {bottom} = useSafeAreaInsets();
  return (
    <View style={[styles.bar, {paddingBottom: bottom}]}>
      {state.routes.map((route, i) => {
        const on = i === state.index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{selected: on}}
            onPress={() => navigation.navigate(route.name)}
            style={styles.tab}>
            <View style={[styles.dot, on && styles.dotOn]} />
            <Text style={[styles.label, on && styles.labelOn]}>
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
  tab: {flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center'},
  dot: {position: 'absolute', top: -3, width: 5, height: 5, borderRadius: 3},
  dotOn: {backgroundColor: colors.blue},
  label: {fontFamily: fonts.sans, fontSize: 15, color: colors.inkFaint},
  labelOn: {fontFamily: fonts.sansBold, color: colors.ink},
});

export default TabBar;
