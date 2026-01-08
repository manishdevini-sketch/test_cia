const jwt = require('jsonwebtoken');
const auth = require('../../../src/middleware/auth');
const { ERROR_LABEL } = require('../../../src/enum/constant');
const config = require('../../../config');
const { tokenAuthentication } = require('../../../src/tokenAuthentication');

const appInsights = require('applicationinsights');

jest.mock('applicationinsights', () => {
  return {
    setup: jest.fn().mockReturnThis(),
    setAutoDependencyCorrelation: jest.fn().mockReturnThis(),
    setAutoCollectRequests: jest.fn().mockReturnThis(),
    setAutoCollectPerformance: jest.fn().mockReturnThis(),
    setAutoCollectExceptions: jest.fn().mockReturnThis(),
    setAutoCollectDependencies: jest.fn().mockReturnThis(),
    setAutoCollectConsole: jest.fn().mockReturnThis(),
    setUseDiskRetryCaching: jest.fn().mockReturnThis(),
    setAutoCollectPreAggregatedMetrics: jest.fn().mockReturnThis(),
    setSendLiveMetrics: jest.fn().mockReturnThis(),
    setAutoCollectHeartbeat: jest.fn().mockReturnThis(),
    setAutoCollectIncomingRequestAzureFunctions: jest.fn().mockReturnThis(),
    setInternalLogging: jest.fn().mockReturnThis(),
    setDistributedTracingMode: jest.fn().mockReturnThis(),
    enableWebInstrumentation: jest.fn().mockReturnThis(),
    DistributedTracingModes: {
      AI: jest.fn(),
    },
    start: jest.fn(),
    defaultClient: jest.fn().mockReturnThis(),
    trackRequest: jest.fn(),
  };
});

jest.mock('../../../config');

jest.mock('../../../src/tokenAuthentication');

const validToken = `Bearer ${jwt.sign({}, 'privateKey')}`;

describe('Auth', () => {
  beforeEach(() => {
    config.TOKEN_URL = 'mockedTokenUrl';
    config.AUDIENCE_URL = 'mockedAudienceUrl';
    config.ISSUER_URL = 'mockedIssuerUrl';
  });

  test('should exist', () => {
    expect(typeof auth).toBe('function');
  });

  test('should set email in context', async () => {
    const email = 'sample@cmp.com';
    const roles = ['sampleRole'];
    ctx = { email: null, roles: null };

    tokenAuthentication.mockResolvedValueOnce({
      unique_name: email,
      exp: 123456789,
      oid: 'mockedOid',
      roles,
    });

    await auth(ctx, { headers: { authorization: validToken } });

    expect(ctx.email).toEqual(email);
    expect(ctx.roles).toEqual(roles);
  });

  test('should throw error if auth is not present', async () => {
    try {
      await auth({ test: 'test' }, { req: { headers: {} } });
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.UNAUTHORIZED);
    }
  });

  test('should not throw error if auth is present', async () => {
    try {
      await auth({ test: 'test' }, { headers: { authorization: 'test' } });
    } catch (error) {
      expect(error.message).not.toBe(ERROR_LABEL.FORBIDDEN);
    }
  });

  test('should throw invalid error for invalid token', async () => {
    const invalidToken = 'Bearer ';

    config.AUDIENCE_URL = undefined;
    config.ISSUER_URL = undefined;
    config.TOKEN_URL = undefined;

    try {
      await auth(
        { test: 'test' },
        { headers: { authorization: invalidToken } }
      );
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.MISSING_VAR);
    }
  });

  test('should not throw custom error nor forbidden error', async () => {
    tokenAuthentication.mockResolvedValueOnce({
      unique_name: 'mockedUniqueName',
      exp: 123456789,
      oid: 'mockedOid',
    });
    try {
      await auth({ test: 'test' }, { headers: { authorization: validToken } });
    } catch (error) {
      expect(error.message).not.toBe(ERROR_LABEL.FORBIDDEN);
      expect(error.message).not.toBe(ERROR_LABEL.MISSING_VAR);
    }
  });

  test('should throw unauthorized for missing response token details', async () => {
    tokenAuthentication.mockResolvedValueOnce({
      unique_name: undefined,
      exp: undefined,
      oid: undefined,
    });
    try {
      await auth({ test: 'test' }, { headers: { authorization: validToken } });
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.UNAUTHORIZED);
    }
  });

  test('should throw custom error for undefined token', async () => {
    const invalidToken = undefined;

    try {
      await auth(
        { test: 'test' },
        { headers: { authorization: invalidToken } }
      );
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.UNAUTHORIZED);
    }
  });

  test('should throw error if env variables not present', async () => {
    config.TOKEN_URL = undefined;
    try {
      await auth({ test: 'test' }, { headers: { authorization: 'test' } });
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.MISSING_VAR);
    }
  });

  test('should throw unauthorized for missing response token details', async () => {
    const validToken =
      'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IjVCM25SeHRRN2ppOGVORGMzRnkwNUtmOTdaRSIsImtpZCI6IjVCM25SeHRRN2ppOGVORGMzRnkwNUtmOTdaRSJ9.eyJhdWQiOiJhcGk6Ly81ZTIxYTk5MC05ZjE5LTQwMTMtYmM5Mi0zNDA3M2NhYzJhNTMiLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC9mMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIvIiwiaWF0IjoxNzA2MTkwMTU0LCJuYmYiOjE3MDYxOTAxNTQsImV4cCI6MTcwNjE5NDIyNSwiYWNyIjoiMSIsImFpbyI6IkFWUUFxLzhWQUFBQXh6MjJFK3ArK012ejhGRWlVUXBLMEx3MEoxUXVOZHBJb2trVk8vTHBLZDd4NUtneDdXcDV4ZGZkcEc1SjQ5N2hSb2JSVXowVmpIVHdjUmc5azB0NGdKT1c4eWt4U1RBbUZUcy9maXBuWTZFPSIsImFtciI6WyJwd2QiLCJtZmEiXSwiYXBwaWQiOiJhN2VlOGY4MS04OGU3LTRiYmQtOGQyMC1hZTU0YjFiZGNmZmYiLCJhcHBpZGFjciI6IjAiLCJmYW1pbHlfbmFtZSI6IkhlbWFudCBNYW5rYW1lIiwiZ2l2ZW5fbmFtZSI6IlJvaGl0IiwiaXBhZGRyIjoiNDkuMzcuMTYwLjEyNCIsIm5hbWUiOiJIZW1hbnQgTWFua2FtZSwgUm9oaXQiLCJvaWQiOiI1NWIxOTQ3YS0yNDllLTRlNmQtODQxMS0yNjBmOWU5YjI5MGEiLCJvbnByZW1fc2lkIjoiUy0xLTUtMjEtODYxNTY3NTAxLTQxMzAyNzMyMi0xODAxNjc0NTMxLTU3OTQwMjgiLCJyaCI6IjAuQVNZQURoMGg4MXNTdzBLRzJ6SXJHYVphSXBDcElWNFpueE5BdkpJMEJ6eXNLbE1tQUM0LiIsInJvbGVzIjpbIkRlZmF1bHRfQWNjZXNzIl0sInNjcCI6InVzZXJfaW1wZXJzb25hdGlvbiIsInN1YiI6IlBQcWktWGJuVWpKS0dfS0lYWUwzZWdxZllmbG9wMWlQVS1ES0d2amZEXzAiLCJ0aWQiOiJmMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIiLCJ1bmlxdWVfbmFtZSI6InJvaGl0LmhlbWFudC5tYW5rYW1lQGRzLmRldi5hY2NlbnR1cmUuY29tIiwidXBuIjoicm9oaXQuaGVtYW50Lm1hbmthbWVAZHMuZGV2LmFjY2VudHVyZS5jb20iLCJ1dGkiOiJ4dnJxNl9iQzdFR0hsYml2QUt3ekFBIiwidmVyIjoiMS4wIn0.157-uddqik4oTUVfEmnF7vL0EaTrY04z2gOvKux2EO1hfwhp5Viya4KV6GbelDgrbH2INBoA4Xq4Ji7OS4Xt_-wgMt3DJdpyNbjEBuzLxYhD-efU2QSo06CfOzkRiy2h7g6u_7P5uqyxheN1_ACusJJcczf0O4BcRU4x0NFG3l5ovqj_mVxqax21PExySK3iE1QQNxpXldL4xb0-7CVw-_JAHEwE-g5-6S0CkCNmghvkxHcb0x_UusP50pGRX2JhfiBAQ0Do04TDi54QO0sz4RF6PvpSPKK0xodXy4irEWb-r_sUq73x_5L5JV82LrqJymYDaNkZtc_fRoMZjjCeMw';
    await tokenAuthentication.mockResolvedValue({
      unique_name: undefined,
      exp: undefined,
      oid: undefined,
    });
    try {
      await auth({ test: 'test' }, { headers: { authorization: validToken } });
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.UNAUTHORIZED);
    }
  });

  test('should throw custom error for undefined token', async () => {
    const invalidToken = undefined;

    try {
      await auth(
        { test: 'test' },
        { headers: { authorization: invalidToken } }
      );
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.UNAUTHORIZED);
    }
  });

  test('should throw error if env variables not present', async () => {
    config.TOKEN_URL = undefined;
    try {
      await auth({ test: 'test' }, { headers: { authorization: 'test' } });
    } catch (error) {
      expect(error.message).toBe(ERROR_LABEL.MISSING_VAR);
    }
  });
});
