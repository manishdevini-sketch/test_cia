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
  // testRegex: '(/tests/)',
  testMatch: ['**/*.(test|spec).js'], // This pattern matches any file ending with ".spec.js"

  // Directories to search for tests when Jest is not explicitly given files/directories to test
  testPathIgnorePatterns: ['/node_modules/', '/swagger/'],

  coveragePathIgnorePatterns: [
    '.eslintrc.js',
    '/config.js',
    '/config/',
    '/constants/',
    '/coverage/',
    '/jest.config.js',
    '/models/',
    '/test/defaults.js',
    '/test/mock-sequelize.js',
    'swagger-config.js',
    'swagger-responses.js',
    'swagger-schemas.js',
    'swagger.js',
    '/swagger/',
    'lint.js',
    '/http-template-get/index.js',
    '/utils/blob-client.js',
    '/utils/joi-validation.js'
  ],

  // The glob patterns Jest uses to detect files that should be included in coverage report
  collectCoverageFrom: ['**/*.{js}', '**/**/*.js', '!**/node_modules/**'],

  // The directory where Jest should output its coverage files
  coverageDirectory: './coverage',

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

  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },

  setupFilesAfterEnv: ['<rootDir>/test/jest.setup.js'],
  coverageReporters: ['lcov', 'text', 'html'],
}
