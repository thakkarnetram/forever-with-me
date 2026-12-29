import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {ErrorText, Link, Screen, TopBar} from '../../components/ui';
import {useAuth} from '../../context/AuthContext';
import {colors, fonts, type} from '../../theme/theme';

const LENGTH = 6;

const mask = email => {
  const [name, domain] = email.split('@');
  return `${name.slice(0, 2)}•••@${domain}`;
};
const clock = seconds =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

const CodeScreen = ({navigation, route}) => {
  const {email, resendAfter = 45} = route.params;
  const {api, verify} = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resendAt, setResendAt] = useState(
    () => Date.now() + resendAfter * 1000,
  );
  const [now, setNow] = useState(Date.now);
  const input = useRef(null);
  const left = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const change = async text => {
    const digits = text.replace(/\D/g, '').slice(0, LENGTH);
    setCode(digits);
    setError('');
    if (digits.length < LENGTH || busy) {
      return;
    }
    setBusy(true);
    try {
      await verify(email, digits);
    } catch (err) {
      setError(err.message);
      // Keep the digits when only the connection failed.
      if (err.status) {
        setCode('');
      }
      setBusy(false);
      input.current?.focus();
    }
  };

  const wait = seconds => {
    setNow(Date.now());
    setResendAt(Date.now() + seconds * 1000);
  };
  const resend = async () => {
    setError('');
    setCode('');
    wait(45);
    try {
      wait((await api.startAuth(email)).resendAfter);
    } catch (err) {
      setError(err.message);
      wait(err.retryAfter || 0);
    }
  };

  return (
    <Screen top={<TopBar icon="back" onIcon={navigation.goBack} />}>
      <Text accessibilityRole="header" style={type.title}>
        Check your inbox
      </Text>
      <View style={styles.sent}>
        <Text style={type.body}>Sent to {mask(email)}.</Text>
        <Link label="Change" onPress={navigation.goBack} />
      </View>
      <View style={styles.code}>
        {Array.from({length: LENGTH}, (_, i) => (
          <View
            key={i}
            style={[styles.digit, i === code.length && styles.digitOn]}>
            <Text allowFontScaling={false} style={styles.number}>
              {code[i] || ''}
            </Text>
          </View>
        ))}
        <TextInput
          ref={input}
          accessibilityLabel="6-digit code"
          autoComplete="one-time-code"
          autoFocus
          caretHidden
          inputMode="numeric"
          maxLength={LENGTH}
          onChangeText={change}
          readOnly={busy}
          style={styles.hidden}
          value={code}
        />
      </View>
      <ErrorText>{error}</ErrorText>
      {busy ? (
        <ActivityIndicator color={colors.blue} style={styles.below} />
      ) : (
        <View style={styles.below}>
          <Text style={type.small}>
            Not there? Check spam
            {left > 0 ? `, or resend in ${clock(left)}.` : '.'}
          </Text>
          {left === 0 && (
            <Link
              label="Send a new code"
              onPress={resend}
              style={styles.resend}
            />
          )}
          {code.length === LENGTH && !!error && (
            <Link
              label="Try again"
              onPress={() => change(code)}
              style={styles.resend}
            />
          )}
        </View>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  sent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  code: {flexDirection: 'row', gap: 9, marginTop: 26},
  digit: {
    flex: 1,
    height: 60,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitOn: {borderBottomColor: colors.blue, borderBottomWidth: 2.5},
  number: {
    fontFamily: fonts.serifLight,
    fontSize: 34,
    lineHeight: 46,
    color: colors.ink,
  },
  hidden: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.01,
    color: 'transparent',
  },
  below: {marginTop: 16, alignItems: 'flex-start'},
  resend: {marginTop: 12},
});

export default CodeScreen;
