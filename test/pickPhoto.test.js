import ImageResizer from '@bam.tech/react-native-image-resizer';
import {launchImageLibrary} from 'react-native-image-picker';
import {pickPhoto} from '../src/data/pickPhoto';

const sizes = list => {
  ImageResizer.createResizedImage.mockReset();
  list.forEach((kb, i) =>
    ImageResizer.createResizedImage.mockResolvedValueOnce({
      path: `/cache/${i}.jpg`,
      size: kb * 1024,
    }),
  );
};

test('shrinks until the photo fits in 150 KB, without its hidden details', async () => {
  launchImageLibrary.mockResolvedValue({assets: [{uri: 'file:///cache/a.jpg'}]});
  sizes([320, 190, 140, 90]);
  expect(await pickPhoto()).toBe('/cache/2.jpg');
  const {calls} = ImageResizer.createResizedImage.mock;
  expect(calls).toHaveLength(3);
  const keepMeta = 7;
  calls.forEach(call => {
    expect(call[0]).toBe('file:///cache/a.jpg'); // always from the original
    expect(call[keepMeta]).toBe(false);
  });
});

test('choosing nothing gives nothing', async () => {
  launchImageLibrary.mockResolvedValue({didCancel: true});
  expect(await pickPhoto()).toBeNull();
});
