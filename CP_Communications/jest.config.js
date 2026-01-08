module.exports = {
  // The root directory that Jest should use as a base for resolving paths
  rootDir: './',

  // A list of file extensions Jest will look for
  moduleFileExtensions: [
    'js',
    'mjs',
    'cjs',
    'jsx',
    'ts',
    'tsx',
    'json',
    'node',
  ],

  // The test environment that will be used for testing
  testEnvironment: 'node',

  // The patterns Jest uses to detect test files
  // testRegex: '\\.test\\.js$',
  testMatch: ['**/*.(test|spec).js'], // This pattern matches any file ending with ".test.js"

  // Directories to search for tests when Jest is not explicitly given files/directories to test
  testPathIgnorePatterns: ['/node_modules/'],

  coveragePathIgnorePatterns: [
    '/coverage/',
    '/config/',
    '/model',
    '/swagger',
    'lint.js',
    '.eslintrc.js',
    'jest.config.js',
    'schema-tester.js',
    // deprecated apis controller paths to ignore
    'http-communication-get',
    'http-communication-get-v2',
    'http-create-post_v2',
    'http-recommendations-get-v2',
    'http-upcoming-events-get',
    'controller/CommunicationUploadController.js',
    'Swagger',
  ],

  // The glob patterns Jest uses to detect files that should be included in coverage report
  collectCoverageFrom: ['**/*.{js}', '!**/node_modules/**'],

  // The directory where Jest should output its coverage files
  coverageDirectory: 'coverage',

  // A list of paths to directories that Jest should use to search for modules
  moduleDirectories: ['node_modules', '<rootDir>/node_modules/@databricks/sql/dist/utils'],

  // Transform files with a given extension using a specific transformer
  transform: {
    '^.+\\.js$': 'babel-jest',
  },

  moduleNameMapper: {
    '^controller/(.*)': '<rootDir>controller/$1',
  },

  // Configuration options for the test runner
  verbose: true,

  collectCoverage: true,

  setupFilesAfterEnv: ['<rootDir>/test/jest.setup.redis-mock.js', '<rootDir>/test/mssql.js'],
  coverageReporters: ['lcov', 'text', 'html'], 
};
