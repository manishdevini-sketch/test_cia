const { Redis } = require('../../../src/redis');
const ForbiddenError = require('../../../src/errors/forbidden');
const InternalError = require('../../../src/errors/internal');
const getUserRoles = require('../../../src/middleware/get-user-roles');

jest.mock('redis', () => {
  const originalModule = jest.requireActual('redis');
  return {
    ...originalModule,
    createClient: jest.fn(() => ({
      on: jest.fn().mockReturnThis(),
      connect: jest.fn(),
    })),
  };
});

const roles = [
  { UserInfoUId: '5dbdd0d7-f18d-4f2f-890d-27c9a3bca8e0', MasterListItemId: 1 },
];

describe('getUserRoles', () => {
  let email, sequelize, redis, query, get, set;

  beforeEach(() => {
    query = jest.fn(() => Promise.resolve([roles]));
    get = jest.fn(() => Promise.resolve(null));
    set = jest.fn(() => {
      return Promise.resolve();
    });

    email = 'example@cmp.com';

    sequelize = {
      query,
      QueryTypes: {
        RAW: 'RAW',
      },
    };
    redis = new Redis({
      REDIS_HOST: 'localhost',
      REDIS_PASSWORD: 'password',
      REDIS_PORT: 6379,
    });

    jest.spyOn(redis, 'get').mockImplementation(get);
    jest.spyOn(redis, 'set').mockImplementation(set);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should get user roles from cache', async () => {
    get = jest.fn(() => Promise.resolve(JSON.stringify(roles)));
    redis.get.mockImplementationOnce(get);

    const result = await getUserRoles({ email, sequelize, redis });

    expect(get).toHaveBeenCalledWith(`user:email:${email}`);
    expect(result).toEqual(roles);
  });

  test('should query database for user roles', async () => {
    const result = await getUserRoles({ email, sequelize, redis });

    expect(query).toHaveBeenCalled();
    expect(result).toEqual(roles);
  });

  test('should set cache after database query', async () => {
    const result = await getUserRoles({ email, sequelize, redis });

    expect(set).toHaveBeenCalledWith(
      `user:email:${email}`,
      JSON.stringify(roles)
    );
    expect(result).toEqual(roles);
  });

  test('should throw forbidden error if email does not exist', async () => {
    email = null;
    error = null;

    try {
      await getUserRoles({ email, sequelize, redis });
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });

  test('should throw internal error if sequelize param is not supplied', async () => {
    sequelize = null;
    error = null;

    try {
      await getUserRoles({ email, sequelize, redis });
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(InternalError);
  });

  test('should throw internal error if there is an issue with database query', async () => {
    query = jest.fn(() => Promise.reject());
    sequelize.query = query;
    error = null;

    try {
      await getUserRoles({ email, sequelize, redis });
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(InternalError);
  });
});

