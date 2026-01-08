describe('Access-Control-Allow-Origin', () => {
  test('should return the origin header if it is in the allowed origins', () => {
    process.env.ALLOWED_ORIGINS = 'http://localhost:3000';
    const { allowedOrigin: origin } = require('../../utils/allowed-origins');

    const allowedOrigin = origin('http://localhost:3000');

    expect(allowedOrigin).toEqual({
      'Access-Control-Allow-Origin': 'http://localhost:3000',
    });
  });

  it('should return false if the origin header is not in the allowed origins', () => {
    process.env.ALLOWED_ORIGINS = 'http://localhost:3000';
    const { allowedOrigin: origin } = require('../../utils/allowed-origins');

    const allowedOrigin = origin('http://localhost:4000');

    expect(allowedOrigin).toBe(false);
  });

  it('should return false if the origin header is not in the allowed origins', () => {
    process.env.ALLOWED_ORIGINS = undefined;
    const { allowedOrigin: origin } = require('../../utils/allowed-origins');

    const allowedOrigin = origin(undefined);

    expect(allowedOrigin).toBe(false);
  });
});
