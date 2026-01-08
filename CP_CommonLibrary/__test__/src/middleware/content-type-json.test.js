const contentTypeJson = require('../../../src/middleware/content-type-json');

describe('Auth', () => {
  test('should exist', () => {
    expect(typeof contentTypeJson).toBe('function');
  })

  test('should exist', () => {
    contentTypeJson({ test: 'test', res: { headers: {} } }, { test: 'test' });
  });
});
