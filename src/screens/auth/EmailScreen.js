import React, {useState} from 'react';
import {Text} from 'react-native';
import {PrivateNote} from '../../components/Seal';
import {
  Button,
  ErrorText,
  Label,
  LineInput,
  Screen,
  TopBar,
} from '../../components/ui';
import {useAuth} from '../../context/AuthContext';
import {type} from '../../theme/theme';

const EmailScreen = ({navigation}) => {
  const {api} = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const address = email.trim();
  const looksRight = /^\S+@\S+\.\S+$/.test(address);

  const send = async () => {
    if (!looksRight || busy) {
      return;
    }
    setBusy(true);
    setError('');
    try {
      const {resendAfter} = await api.startAuth(address);
      navigation.navigate('Code', {email: address, resendAfter});
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      top={<TopBar icon="back" onIcon={navigation.goBack} />}
      footer={
        <Button
          label="Send code"
          busy={busy}
          disabled={!looksRight}
          onPress={send}
        />
      }>
      <Text accessibilityRole="header" style={type.title}>
        Your email, so only you can open this
      </Text>
      <Label>Email</Label>
      <LineInput
        accessibilityLabel="Email"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        autoFocus
        inputMode="email"
        maxLength={254}
        onChangeText={setEmail}
        onSubmitEditing={send}
        placeholder="you@example.com"
        returnKeyType="send"
        value={email}
      />
      <ErrorText>{error}</ErrorText>
      <PrivateNote>
        We’ll send a 6-digit code. Your email is stored encrypted.
      </PrivateNote>
    </Screen>
  );
};

export default EmailScreen;
