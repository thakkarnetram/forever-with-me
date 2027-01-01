import ImageResizer from '@bam.tech/react-native-image-resizer';
import {unlink} from '@dr.pogodin/react-native-fs';
import {launchImageLibrary} from 'react-native-image-picker';

const TARGET = 150 * 1024;
// Longest side and quality, best first. Most photos fit within the first three.
const STEPS = [
  [1600, 80],
  [1600, 68],
  [1440, 60],
  [1280, 52],
  [1080, 45],
  [900, 40],
];

const tidy = path => unlink(path).catch(() => {});

// Makes a small copy of the photo. Making a new picture also leaves out the
// hidden details of the original, such as where it was taken.
export const shrink = async uri => {
  let result;
  for (const [side, quality] of STEPS) {
    const next = await ImageResizer.createResizedImage(
      uri,
      side,
      side,
      'JPEG',
      quality,
      0,
      null,
      false,
      {mode: 'contain', onlyScaleDown: true},
    );
    if (result) {
      await tidy(result.path);
    }
    result = next;
    if (result.size <= TARGET) {
      break;
    }
  }
  return result.path;
};

// The path of a small copy, or null if nothing was chosen. The photo in the
// gallery is never changed.
export const pickPhoto = async () => {
  const {assets, errorCode} = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: 1,
  });
  if (errorCode) {
    throw new Error(errorCode);
  }
  const uri = assets?.[0]?.uri;
  if (!uri) {
    return null;
  }
  try {
    return await shrink(uri);
  } finally {
    if (uri.startsWith('file://')) {
      await tidy(decodeURI(uri.slice('file://'.length))); // the picker's own copy
    }
  }
};
