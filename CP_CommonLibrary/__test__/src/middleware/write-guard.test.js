const { ForbiddenError, InternalError } = require('../../../src/errors');
const writeGuard = require('../../../src/middleware/write-guard');
const { API_ROLES } = require('../../../src/enum');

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

jest.mock('../../../src/redis');

describe('writeGuard', () => {
  let userInfoUId, roles, ctx, input;

  beforeEach(() => {
    userInfoUId = 'sampleUserInfoUId';
    roles = [API_ROLES.ProgramEditor];
    ctx = { userInfoUId, roles, log: { error: jest.fn() } };

    input = {
      sequelize: {
        query: jest.fn(() => Promise.resolve([[{ id: 'sampleProjectId' }]])),
        QueryTypes: { RAW: 'RAW' },
      },
      redis: {
        get: jest.fn(() =>
          Promise.resolve(JSON.stringify([{ id: 'sampleProjectId' }]))
        ),
        set: jest.fn(() => Promise.resolve()),
        isReady: true,
      },
      getIds: jest.fn(() => ['sampleProjectId']),
      getLevel: jest.fn(() => 'PROJECT'),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return a function', () => {
    const result = writeGuard(input);
    expect(typeof result).toBe('function');
  });

  test('should skip validation if roles are not program or project', async () => {
    ctx.roles = [API_ROLES.EnterpriseAdmin];
    const fn = writeGuard(input);
    await fn(ctx);

    expect(input.getIds).not.toHaveBeenCalled();
    expect(input.getLevel).not.toHaveBeenCalled();
  });

  test('should perform case-insensitive role validation with project', async () => {
    let error = null;

    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }
    expect(error).toBeNull();
  });

  test('should perform case-insensitive role validation program', async () => {
    input.getLevel = jest.fn(() => 'PROGRAM');
    let error = null;

    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }
    expect(error).toBeNull();
  });

  test('should query DB for access right with project', async () => {
    input.redis.get = jest.fn(() => Promise.resolve());

    const fn = writeGuard(input);
    await fn(ctx);

    expect(input.sequelize.query).toHaveBeenCalled();
    expect(input.redis.set).toHaveBeenCalled();
  });

  test('should query DB for access right with program', async () => {
    input.getLevel = jest.fn(() => 'PROGRAM');
    input.redis.get = jest.fn(() => Promise.resolve());

    const fn = writeGuard(input);
    await fn(ctx);

    expect(input.sequelize.query).toHaveBeenCalled();
    expect(input.redis.set).toHaveBeenCalled();
  });

  test('should throw forbidden error if userInfoUId is empty', async () => {
    ctx.userInfoUId = null;
    let error;

    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });

  test('should throw forbidden error if DB query return no result', async () => {
    input.getIds = jest.fn(() => ['sampleProjectId2']);

    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });

  test('should throw forbidden error if user has no access', async () => {
    input.redis.get = jest.fn(() => Promise.resolve());
    input.sequelize.query = jest.fn(() => Promise.resolve([[]]));
    input.getIds = jest.fn(() => ['sampleProjectId2']);

    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });

  test('should handle database error', async () => {
    input.redis.get = jest.fn(() => Promise.resolve());
    input.sequelize.query = jest.fn(() => Promise.reject());

    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(InternalError);
  });

  test('should throw forbidden error if user does not have access to all IDs', async () => {
    const idsAccessed = ['1', '2', '3', '4', '5'];
    const idsWithAccess = [{ id: '2' }, { id: '3' }, { id: '4' }];
    input.redis.get = jest.fn(() => Promise.resolve());
    input.sequelize.query = jest.fn(() => Promise.resolve([idsWithAccess]));
    input.getIds = jest.fn(() => idsAccessed);

    let error;
    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });

  test('should handle undefined ID values', async () => {
    const idsAccessed = ['1', undefined];
    const idsWithAccess = [{ id: '1' }];
    input.redis.get = jest.fn(() => Promise.resolve());
    input.sequelize.query = jest.fn(() => Promise.resolve([idsWithAccess]));
    input.getIds = jest.fn(() => idsAccessed);

    const fn = writeGuard(input);
    await fn(ctx);

    expect(input.sequelize.query).toHaveBeenCalled();
    expect(input.redis.set).toHaveBeenCalled();
  });

  test('should handle undefined ID values and deny if none defined', async () => {
    const idsAccessed = [undefined];
    const idsWithAccess = [{ id: '1' }];
    input.redis.get = jest.fn(() => Promise.resolve());
    input.sequelize.query = jest.fn(() => Promise.resolve([idsWithAccess]));
    input.getIds = jest.fn(() => idsAccessed);

    let error;
    try {
      const fn = writeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });
});

