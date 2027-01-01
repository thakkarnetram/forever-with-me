import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, fonts, night as nightColors, type} from '../theme/theme';
import Icon from './Icon';

// `footer` stays above the keyboard while the rest scrolls.
export const Screen = ({
  children,
  footer,
  scroll = true,
  edges = ['top', 'bottom'],
  background = colors.paper,
  top,
}) => (
  <SafeAreaView
    edges={edges}
    style={[styles.screen, {backgroundColor: background}]}>
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      {top}
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={styles.static}>{children}</View>
      )}
      {footer && <View style={styles.footer}>{footer}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>
);

export const TopBar = ({
  icon,
  onIcon,
  title,
  large,
  action,
  onAction,
  actionDisabled,
  night,
}) => (
  <View style={styles.top}>
    {icon && (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={icon === 'back' ? 'Back' : 'Close'}
        hitSlop={12}
        onPress={onIcon}>
        <Icon
          name={icon}
          size={24}
          color={night ? nightColors.inkSoft : colors.inkSoft}
        />
      </Pressable>
    )}
    <Text
      accessibilityRole="header"
      numberOfLines={2}
      style={[
        large ? styles.topLarge : styles.topTitle,
        night && {color: nightColors.inkSoft},
      ]}>
      {title}
    </Text>
    {action && (
      <Link
        label={action}
        onPress={onAction}
        disabled={actionDisabled}
        color={night ? nightColors.blue : colors.blue}
      />
    )}
  </View>
);

export const Button = ({
  label,
  onPress,
  kind = 'solid',
  busy,
  disabled,
  style,
}) => {
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{disabled: !!off, busy: !!busy}}
      disabled={off}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        kind === 'solid' && styles.solid,
        disabled && kind === 'solid' && styles.off,
        pressed && styles.pressed,
        style,
      ]}>
      {busy ? (
        <ActivityIndicator color={kind === 'solid' ? '#FFFFFF' : colors.blue} />
      ) : (
        <Text
          style={[
            styles.buttonText,
            kind === 'quiet' && styles.quietText,
            disabled && styles.offText,
          ]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
};

export const Link = ({
  label,
  onPress,
  disabled,
  color = colors.blue,
  style,
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{disabled: !!disabled}}
    disabled={disabled}
    hitSlop={12}
    onPress={onPress}
    style={({pressed}) => [pressed && styles.pressed, style]}>
    <Text style={[type.link, {color: disabled ? colors.outline : color}]}>
      {label}
    </Text>
  </Pressable>
);

export const Label = ({children}) => (
  <Text style={styles.label}>{children}</Text>
);

export const LineInput = ({style, ...props}) => (
  <TextInput
    placeholderTextColor={colors.outline}
    selectionColor={colors.blue}
    underlineColorAndroid="transparent"
    style={[styles.input, style]}
    {...props}
  />
);

export const Chips = ({options, value, onChange}) => (
  <View style={styles.chips}>
    {options.map(option => {
      const on = option.value === value;
      return (
        <Pressable
          key={option.value}
          accessibilityRole="button"
          accessibilityState={{selected: on}}
          onPress={() => onChange(option.value)}
          style={[styles.chip, on && styles.chipOn]}>
          <Text style={[styles.chipText, on && styles.chipTextOn]}>
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export const Row = ({
  label,
  detail,
  left,
  right,
  value,
  onPress,
  color = colors.ink,
  last,
}) => (
  <Pressable
    accessibilityRole={onPress ? 'button' : undefined}
    disabled={!onPress}
    onPress={onPress}
    style={({pressed}) => [
      styles.row,
      last && styles.rowLast,
      pressed && styles.pressed,
    ]}>
    {left}
    <View style={styles.fill}>
      {typeof label === 'string' ? (
        <Text numberOfLines={1} style={[type.item, {color}]}>
          {label}
        </Text>
      ) : (
        label
      )}
      {!!detail && <Text style={type.small}>{detail}</Text>}
    </View>
    {!!value && <Text style={type.small}>{value}</Text>}
    {right}
  </Pressable>
);

export const Section = ({children}) => (
  <Text style={styles.section}>{children}</Text>
);

export const Sheet = ({visible, onClose, night, children}) => {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}>
      <View style={styles.sheetWrap}>
        <Pressable
          accessibilityLabel="Close"
          accessibilityRole="button"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, styles.scrim]}
        />
        <View
          style={[
            styles.sheet,
            night && {backgroundColor: nightColors.paperRaised},
            {paddingBottom: insets.bottom + 18},
          ]}>
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
};

export const ErrorText = ({children, color}) =>
  children ? (
    <Text
      accessibilityLiveRegion="polite"
      style={[styles.error, color && {color}]}>
      {children}
    </Text>
  ) : null;

const styles = StyleSheet.create({
  fill: {flex: 1},
  screen: {flex: 1},
  scroll: {flexGrow: 1, paddingHorizontal: 22, paddingBottom: 24},
  static: {flex: 1, paddingHorizontal: 22},
  footer: {paddingHorizontal: 22, paddingTop: 8, paddingBottom: 12},
  top: {
    minHeight: 56,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  topTitle: {...type.item, flex: 1},
  topLarge: {...type.heading, flex: 1},
  button: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solid: {backgroundColor: colors.blue},
  off: {backgroundColor: '#DCDAD3'},
  pressed: {opacity: 0.65},
  buttonText: {fontFamily: fonts.sansBold, fontSize: 16, color: '#FFFFFF'},
  quietText: {color: colors.blue},
  offText: {color: colors.inkFaint},
  label: {...type.small, color: colors.inkSoft, marginTop: 20, marginBottom: 6},
  input: {
    fontFamily: fonts.sans,
    fontSize: 18,
    color: colors.ink,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.outline,
    paddingHorizontal: 0,
    paddingVertical: 8,
    minHeight: 46,
  },
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  chipOn: {backgroundColor: colors.blueSoft, borderColor: colors.blueSoft},
  chipText: {fontFamily: fonts.sans, fontSize: 14.5, color: colors.inkSoft},
  chipTextOn: {fontFamily: fonts.sansBold, color: colors.blue},
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLast: {borderBottomWidth: 0},
  section: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: colors.ink,
    marginTop: 24,
  },
  scrim: {backgroundColor: colors.scrim},
  sheetWrap: {flex: 1, justifyContent: 'flex-end'},
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.paper,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  handle: {
    width: 34,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C8C5BC',
    alignSelf: 'center',
    marginBottom: 16,
  },
  error: {
    ...type.small,
    color: colors.ink,
    fontFamily: fonts.sansBold,
    marginTop: 12,
  },
});
