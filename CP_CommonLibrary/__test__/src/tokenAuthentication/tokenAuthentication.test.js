const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');
const config = require('../../../config');
const { tokenAuthentication } = require('../../../src/tokenAuthentication');

jest.mock('jsonwebtoken');
jest.mock('jwks-rsa');

describe('tokenAuthentication', () => {
  const accessToken = 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IjVCM25SeHRRN2ppOGVORGMzRnkwNUtmOTdaRSIsImtpZCI6IjVCM25SeHRRN2ppOGVORGMzRnkwNUtmOTdaRSJ9.eyJhdWQiOiJhcGk6Ly81ZTIxYTk5MC05ZjE5LTQwMTMtYmM5Mi0zNDA3M2NhYzJhNTMiLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC9mMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIvIiwiaWF0IjoxNzA2MDE0NzU1LCJuYmYiOjE3MDYwMTQ3NTUsImV4cCI6MTcwNjAxODk1MSwiYWNyIjoiMSIsImFpbyI6IkFWUUFxLzhWQUFBQWFaL2hjNHlmQ1ptSU4yYkNRZzIvbi9zMG1oVUQxTmR3dWdSZzhoVEdqWFk5SzFuMXI2YlJlYkFiWEc1ZmVrNHhMdGp3c0gzampKYnozVVlUTzB2VGxHQkpiZVhHUWwwNVRCU1RFQ3dwRTZrPSIsImFtciI6WyJwd2QiLCJtZmEiXSwiYXBwaWQiOiJhN2VlOGY4MS04OGU3LTRiYmQtOGQyMC1hZTU0YjFiZGNmZmYiLCJhcHBpZGFjciI6IjAiLCJmYW1pbHlfbmFtZSI6IkhlbWFudCBNYW5rYW1lIiwiZ2l2ZW5fbmFtZSI6IlJvaGl0IiwiaXBhZGRyIjoiNDkuMzcuMTYwLjIwIiwibmFtZSI6IkhlbWFudCBNYW5rYW1lLCBSb2hpdCIsIm9pZCI6IjU1YjE5NDdhLTI0OWUtNGU2ZC04NDExLTI2MGY5ZTliMjkwYSIsIm9ucHJlbV9zaWQiOiJTLTEtNS0yMS04NjE1Njc1MDEtNDEzMDI3MzIyLTE4MDE2NzQ1MzEtNTc5NDAyOCIsInJoIjoiMC5BU1lBRGgwaDgxc1N3MEtHMnpJckdhWmFJcENwSVY0Wm54TkF2SkkwQnp5c0tsTW1BQzQuIiwicm9sZXMiOlsiRGVmYXVsdF9BY2Nlc3MiXSwic2NwIjoidXNlcl9pbXBlcnNvbmF0aW9uIiwic3ViIjoiUFBxaS1YYm5VakpLR19LSVhZTDNlZ3FmWWZsb3AxaVBVLURLR3ZqZkRfMCIsInRpZCI6ImYzMjExZDBlLTEyNWItNDJjMy04NmRiLTMyMmIxOWE2NWEyMiIsInVuaXF1ZV9uYW1lIjoicm9oaXQuaGVtYW50Lm1hbmthbWVAZHMuZGV2LmFjY2VudHVyZS5jb20iLCJ1cG4iOiJyb2hpdC5oZW1hbnQubWFua2FtZUBkcy5kZXYuYWNjZW50dXJlLmNvbSIsInV0aSI6Ik0tbXlSZVFIb0V1ZDF5clU4Q0lVQUEiLCJ2ZXIiOiIxLjAifQ.tylf4SQ4hiQrDTu7ih4AguDaW0GhC-zuELrKv7i3DzZgq0RmZcslI1bSUlt5n7duTm88ZUku_feoidKPCvk6L971z-yxohzqJovM_dQBjxmbFm_7AFP01Z_nIUfmm7Bz56963EVCAMXw1prodAfF8v0XmbtgXt-oDCiyj32AcQOFSHGlYTef6XNexxt3TkQ1wtvx1jpVg-tQnh7HH0z7i6I7muUn9y8bJpfbE0VlHqjrZibA9PgFwbjQP8P2wb6wB74aQ25ISyc_Ge3xzZ8-wDO364Z0x1yo58g5yOoGLsc9rCrI7JiFrvR3bUNXaVKkLZJ-7HDEHhoruASdb4zaaQ';
  const kid = '5B3nRxtQ7ji8eNDc3Fy05Kf97ZE';

  const jwksClientMock = {
    getSigningKey: jest.fn()
  };

  const decodedToken = { sub: 'userId', username: 'john.doe' };

  beforeEach(() => {
    jest.clearAllMocks();

    jwksClient.mockImplementation(() => jwksClientMock);

    jwt.verify.mockImplementation((token, key, options, callback) => {
      if (token === accessToken) {
        callback(null, decodedToken);
      } else {
        callback(new Error('Invalid token'));
      }
    });
  });

  test('should verify token and resolve with decoded payload', async () => {
    jwksClientMock.getSigningKey.mockImplementation((kid, callback) => {
      callback(null, { publicKey: 'mockedPublicKey' });
    });

    const result = await tokenAuthentication(accessToken, kid);

    expect(jwksClientMock.getSigningKey).toHaveBeenCalledWith(kid, expect.any(Function));
    expect(jwt.verify).toHaveBeenCalledWith(
      accessToken,
      'mockedPublicKey',
      {
        algorithms: ['RS256'],
        audience: config.AUDIENCE_URL,
        issuer: config.ISSUER_URL
      },
      expect.any(Function)
    );
    expect(result).toEqual(decodedToken);
  });

  test('should reject with an error if getSigningKey fails', async () => {
    jwksClientMock.getSigningKey.mockImplementation((kid, callback) => {
      callback(new Error('Failed to get signing key'));
    });

    await expect(tokenAuthentication(accessToken, kid)).rejects.toThrow('Failed to get signing key');

    expect(jwksClientMock.getSigningKey).toHaveBeenCalledWith(kid, expect.any(Function));
    expect(jwt.verify).not.toHaveBeenCalled();
  });

  test('should reject with an error if jwt.verify fails', async () => {
    jwksClientMock.getSigningKey.mockImplementation((kid, callback) => {
      callback(null, { rsaPublicKey: 'mockedPublicKey' });
    });

    jwt.verify.mockImplementation((token, key, options, callback) => {
      callback(new Error('Failed to verify token'));
    });

    await expect(tokenAuthentication(accessToken, kid)).rejects.toThrow('Failed to verify token');

    expect(jwksClientMock.getSigningKey).toHaveBeenCalledWith(kid, expect.any(Function));
    expect(jwt.verify).toHaveBeenCalledWith(
      accessToken,
      'mockedPublicKey',
      {
        algorithms: ['RS256'],
        audience: config.AUDIENCE_URL,
        issuer: config.ISSUER_URL
      },
      expect.any(Function)
    );
  });
});
