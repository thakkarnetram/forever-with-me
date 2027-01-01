module.exports = {
  preset: '@react-native/jest-preset',
  testTimeout: 20000, // the first run on a busy computer is slow
  maxWorkers: 4, // one per core can use up all the memory
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((@react-native|react-native|@react-navigation)(-.*)?|@react-native-async-storage)/)',
  ],
};
