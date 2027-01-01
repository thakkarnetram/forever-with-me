import React, {useState} from 'react';
import {Text} from 'react-native';
import {
  Button,
  ErrorText,
  Label,
  LineInput,
  Link,
  Screen,
  TopBar,
} from '../../components/ui';
import {useAlbum} from '../../context/AlbumContext';
import {useAuth} from '../../context/AuthContext';
import {colors, type} from '../../theme/theme';

const WORD = 'DELETE';

const DeleteAccountScreen = ({navigation}) => {
  const {api, signOut} = useAuth();
  const {store, people} = useAlbum();
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const names = people.map(p => p.name).join(', ');

  const remove = async () => {
    setBusy(true);
    setError('');
    try {
      await api.deleteAccount();
    } catch (err) {
      setError(`Nothing was deleted. ${err.message}`);
      setBusy(false);
      return;
    }
    await store.erase();
    await signOut();
  };

  return (
    <Screen
      top={<TopBar icon="back" onIcon={navigation.goBack} />}
      footer={
        <>
          <Button
            label="Keep my account"
            onPress={navigation.goBack}
            disabled={busy}
          />
          <Button
            kind="quiet"
            label="Delete everything"
            busy={busy}
            disabled={typed.trim().toUpperCase() !== WORD}
            onPress={remove}
          />
        </>
      }>
      <Text accessibilityRole="header" style={type.title}>
        Before you go
      </Text>
      <Text style={[type.body, {marginTop: 10}]}>
        This deletes your account and everything you’ve saved
        {names ? ` for ${names}` : ''}. It also destroys the key that encrypts
        it, so nothing can be recovered, even by us.
      </Text>
      <Link
        label="Make a copy first"
        onPress={() => navigation.navigate('Copy')}
        style={{marginTop: 16}}
      />
      <Label>Type {WORD} to confirm</Label>
      <LineInput
        accessibilityLabel={`Type ${WORD} to confirm`}
        autoCapitalize="characters"
        autoCorrect={false}
        onChangeText={setTyped}
        placeholder={WORD}
        style={{color: colors.seal}}
        value={typed}
      />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
};

export default DeleteAccountScreen;
