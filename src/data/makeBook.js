import {NativeModules} from 'react-native';
import {
  CachesDirectoryPath,
  exists,
  mkdir,
  unlink,
  writeFile,
} from '@dr.pogodin/react-native-fs';
import {bookPage} from './bookPage';

const FOLDER = `${CachesDirectoryPath}/book`;

// Our own module (PrinterModule.kt). Only on Android so far.
export const canMakeBook = () => !!NativeModules.Printer;

// The page isn't encrypted, so it may not stay behind in the app.
const clear = async () => {
  if (await exists(FOLDER)) {
    await unlink(FOLDER);
  }
};

// Opens the phone's own print screen, which can also save a PDF. Resolves when
// that screen is closed; the phone doesn't say what was chosen there.
export const makeBook = async (store, person, withLetters) => {
  const theirs = kind =>
    store.list(kind).filter(r => r.lovedOneId === person.id);
  await clear();
  try {
    await mkdir(FOLDER);
    const path = `${FOLDER}/book.html`;
    await writeFile(
      path,
      bookPage({
        person,
        sayings: theirs('sayings'),
        memories: theirs('memories'),
        letters: withLetters ? theirs('letters') : [],
        photoUrl: id => store.photoUri(id),
      }),
      'utf8',
    );
    await NativeModules.Printer.print(
      `file://${path}`,
      `${person.name} - memory book`,
    );
  } finally {
    await clear();
  }
};
