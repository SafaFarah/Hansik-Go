
module.exports = {
  testEnvironment: 'jsdom',

  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest'
  },

  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],

  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(svg|png|jpg|jpeg|gif|webp)$': '<rootDir>/tests/fileMock.js'
  },

  testMatch: [
    '<rootDir>/tests/**/*.test.[jt]s?(x)'
  ],

  clearMocks: true
}
