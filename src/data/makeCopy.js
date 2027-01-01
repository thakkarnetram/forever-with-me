import {
  CachesDirectoryPath,
  copyFile,
  exists,
  mkdir,
  unlink,
  writeFile,
} from '@dr.pogodin/react-native-fs';
import {
  errorCodes,
  isErrorWithCode,
  saveDocuments,
} from '@react-native-documents/picker';
import {zip} from 'react-native-zip-archive';
import {copyPage} from './copyPage';

const FOLDER = `${CachesDirectoryPath}/copy`;
const KINDS = ['lovedOnes', 'sayings', 'memories', 'letters'];

// The copy isn't encrypted, so nothing of it may stay behind in the app.
const clear = async () => {
  if (await exists(FOLDER)) {
    await unlink(FOLDER);
  }
};

const forFile = ({dirty, rev, rejected, photoSent, ...record}) => record;

// The date where the user is, not in UTC.
const today = () => {
  const now = new Date();
  const two = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
};

// Writes everything to one ZIP and asks where to put it. Returns false if the
// user changed their mind.
export const makeCopy = async store => {
  const inside = `${FOLDER}/Forever With Me`;
  const day = today();
  const fileName = `Forever With Me ${day}.zip`;
  const target = `${FOLDER}/copy.zip`;
  await clear();
  try {
    await mkdir(`${inside}/photos`);
    const [people, sayings, memories, letters] = KINDS.map(kind =>
      store.list(kind),
    );
    const names = new Map();
    for (const {photoId} of [...people, ...memories]) {
      if (photoId && store.photos.has(photoId)) {
        const name = `photos/${String(names.size + 1).padStart(4, '0')}.jpg`;
        await copyFile(store.files.pathOf(photoId), `${inside}/${name}`);
        names.set(photoId, name);
      }
    }
    const photoName = id => names.get(id);
    await writeFile(
      `${inside}/Open me.html`,
      copyPage({people, sayings, memories, letters, photoName}),
      'utf8',
    );
    const withPhoto = record => ({
      ...forFile(record),
      ...(record.photoId && {photo: photoName(record.photoId) ?? null}),
    });
    await writeFile(
      `${inside}/data.json`,
      JSON.stringify(
        {
          people: people.map(withPhoto),
          sayings: sayings.map(forFile),
          memories: memories.map(withPhoto),
          letters: letters.map(forFile),
        },
        null,
        2,
      ),
      'utf8',
    );
    await zip(inside, target);
    const [saved] = await saveDocuments({
      sourceUris: [`file://${encodeURI(target)}`],
      copy: true,
      mimeType: 'application/zip',
      fileName,
    });
    if (saved.error) {
      throw new Error(saved.error);
    }
    return true;
  } catch (err) {
    if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
      return false;
    }
    throw err;
  } finally {
    await clear();
  }
};
