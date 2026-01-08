const ForbiddenError = require('../../../src/errors/forbidden');
const setUserInfoInRequest = require('../../../src/middleware/set-user-info-in-request');
const getUserRoles = require('../../../src/middleware/get-user-roles');

const email = 'sample@cmp.com';
const roles = [
  {
    ClientUId: '0afaa149-08ac-4ee3-aec7-45b56fc8172a',
    UserInfoUId: '163b2d40-c314-43fe-94df-a110e3d71e17',
  },
];

jest.mock('../../../src/middleware/get-user-roles');

describe('setUserInfoInRequest', () => {
  let ctx, req, sequelize, redis;

  beforeEach(() => {
    ctx = { email };
    req = { params: {} };
    sequelize = {};
    getUserRoles.mockImplementation(() => roles);
    redis = {};
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return a function', () => {
    const result = setUserInfoInRequest({ sequelize, redis });
    expect(typeof result).toBe('function');
  });

  test('should set userInfoUId and clientUId in context', async () => {
    const fn = setUserInfoInRequest({ sequelize, redis });
    await fn(ctx, req);

    expect(getUserRoles).toHaveBeenCalledWith({ email, sequelize, redis });
    expect(ctx).toHaveProperty('clientUId');
    expect(ctx.userInfoUId).toEqual(roles[0].UserInfoUId);
    expect(ctx.clientUId).toEqual(roles[0].ClientUId);
  });

  test('should throw forbidden error if roles is empty', async () => {
    getUserRoles.mockImplementation();
    error = null;

    try {
      const fn = setUserInfoInRequest({ sequelize, redis });
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });
});

