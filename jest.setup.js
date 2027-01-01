/* eslint-env jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {API_URL: 'http://server.test'},
}));
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Phone features, kept in memory. `files` holds every file by its path.
jest.mock('@dr.pogodin/react-native-fs', () => {
  const files = new Map();
  const under = folder =>
    [...files.keys()].filter(path => path.startsWith(`${folder}/`));
  return {
    files,
    DocumentDirectoryPath: '/documents',
    CachesDirectoryPath: '/cache',
    exists: async path => files.has(path) || under(path).length > 0,
    mkdir: async () => {},
    readDir: async folder =>
      under(folder).map(path => ({name: path.split('/').at(-1), path})),
    readFile: async path => files.get(path),
    writeFile: async (path, text) => void files.set(path, text),
    appendFile: async (path, text) =>
      void files.set(path, (files.get(path) ?? '') + text),
    copyFile: async (from, to) => void files.set(to, files.get(from)),
    moveFile: async (from, to) => {
      files.set(to, files.get(from));
      files.delete(from);
    },
    unlink: async path =>
      [path, ...under(path)].forEach(each => files.delete(each)),
  };
});
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(async () => ({didCancel: true})),
}));
jest.mock('@bam.tech/react-native-image-resizer', () => ({
  __esModule: true,
  default: {createResizedImage: jest.fn()},
}));
jest.mock('react-native-zip-archive', () => ({zip: jest.fn(async () => {})}));
jest.mock('@react-native-documents/picker', () => ({
  errorCodes: {OPERATION_CANCELED: 'OPERATION_CANCELED'},
  isErrorWithCode: err => !!err?.code,
  saveDocuments: jest.fn(async () => [{error: null}]),
}));
