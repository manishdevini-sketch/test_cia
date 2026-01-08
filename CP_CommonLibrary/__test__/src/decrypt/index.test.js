const { decodeToken } = require("../../../src/decrypt");

describe('decodeToken', () => {
  test('should exist', () => {
    expect(typeof decodeToken).toBe('function');
  });

  test('should return null when no access token provided', async () => {
    const token = await decodeToken();

    expect(token).toBe(null);
  });
});
