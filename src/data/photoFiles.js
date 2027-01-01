import {
  CachesDirectoryPath,
  DocumentDirectoryPath,
  exists,
  mkdir,
  moveFile,
  readDir,
  readFile,
  unlink,
  writeFile,
} from '@dr.pogodin/react-native-fs';

// The phone's own copy of every photo, so the album works offline.
export const createPhotoFiles = userId => {
  const folder = `${DocumentDirectoryPath}/photos/${userId}`;
  const pathOf = id => `${folder}/${id}.jpg`;
  const remove = async path => {
    if (await exists(path)) {
      await unlink(path);
    }
  };
  return {
    pathOf,
    list: async () => {
      await mkdir(folder);
      return (await readDir(folder))
        .filter(file => file.name.endsWith('.jpg'))
        .map(file => file.name.slice(0, -'.jpg'.length));
    },
    keep: async (from, id) => {
      await mkdir(folder);
      await moveFile(from, pathOf(id));
    },
    read: id => readFile(pathOf(id), 'base64'),
    // Written under another name first, so a photo is never half there.
    write: async (id, base64) => {
      await mkdir(folder);
      const part = `${CachesDirectoryPath}/${id}.part`;
      await writeFile(part, base64, 'base64');
      await moveFile(part, pathOf(id));
    },
    remove: id => remove(pathOf(id)),
    eraseAll: () => remove(folder),
  };
};
