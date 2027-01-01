import React, {useState} from 'react';
import {Image, Modal, Pressable, StyleSheet, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAlbum} from '../context/AlbumContext';
import {pickPhoto} from '../data/pickPhoto';
import {colors, night} from '../theme/theme';
import Icon from './Icon';
import {Initial} from './Print';

// A photo from the album. Blank paper until it has reached this phone.
const Photo = ({id, path, onShape, fit = 'cover', label}) => {
  const {store} = useAlbum();
  const uri = path ? `file://${path}` : store.photoUri(id);
  if (!uri) {
    return <View style={styles.blank} />;
  }
  return (
    <Image
      accessible={!!label}
      accessibilityLabel={label}
      source={{uri}}
      resizeMode={fit}
      resizeMethod="resize"
      onLoad={event => {
        const {width, height} = event.nativeEvent.source;
        onShape?.(width / height);
      }}
      style={styles.fill}
    />
  );
};

export const Portrait = ({person, size}) =>
  person.photoId ? (
    <Photo id={person.photoId} />
  ) : (
    <Initial name={person.name} size={size} />
  );

// The whole photo, on the dark of the album's cover.
export const PhotoViewer = ({visible, onClose, ...photo}) => (
  <Modal
    statusBarTranslucent
    navigationBarTranslucent
    animationType="fade"
    visible={visible}
    onRequestClose={onClose}>
    <SafeAreaView style={styles.viewer}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close photo"
        hitSlop={12}
        onPress={onClose}
        style={styles.close}>
        <Icon name="close" size={26} color={night.inkSoft} />
      </Pressable>
      <View style={styles.fill}>
        <Photo {...photo} fit="contain" />
      </View>
    </SafeAreaView>
  </Modal>
);

// Choosing a photo for a form. `path` is the new one, before it's saved.
export const usePhotoPick = onError => {
  const [path, setPath] = useState(null);
  const [busy, setBusy] = useState(false);
  const pick = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    onError('');
    try {
      const next = await pickPhoto();
      if (next) {
        setPath(next);
      }
    } catch {
      onError('That photo couldn’t be opened. Please try another one.');
    }
    setBusy(false);
  };
  return {path, busy, pick, clear: () => setPath(null)};
};

const styles = StyleSheet.create({
  fill: {flex: 1},
  blank: {flex: 1, backgroundColor: colors.paperDeep},
  viewer: {flex: 1, backgroundColor: night.paper},
  close: {alignSelf: 'flex-end', padding: 16},
});

export default Photo;
