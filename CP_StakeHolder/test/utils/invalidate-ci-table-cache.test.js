const { invalidateCITableCache } = require ("../../utils/invalidate-ci-table-cache");
const { redis } = require("../../redis");
const sequelize = require('../../config/database.js');
const context = {
    log: { error: jest.fn() },
};
const programId = 'myProgramId';
const projectId = 'myProjectId';

jest.mock('../../config/database.js', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select'
    }
  };
});

describe('invalidateCITableCache', () => {
  it('should delete both project and program keys in redis', async () => {
     // Mock sequelize query
    sequelize.query.mockResolvedValueOnce([[{ ProgramUId: programId }]]);
    const myRedisKeysResponse = [[`project:${projectId}:change-impact:table:v1:123`], [`program:${programId}:change-impact:table:v1:123`], [`project:${projectId}:change-impact:table:v2:123`], [`program:${programId}:change-impact:table:v2:123`], [`project:${projectId}:change-impact:table:v3:123`], [`program:${programId}:change-impact:table:v3:123`]];
    const redisDelSpy = jest.spyOn(redis, 'del').mockResolvedValue();
    const redisKeysSpy = jest.spyOn(redis, 'keys').mockImplementation(async (pattern) => {
      if (pattern === `project:${projectId}:change-impact:table:v1:*`) {
        return myRedisKeysResponse[0];
      }
      if (pattern === `program:${programId}:change-impact:table:v1:*`) {
        return myRedisKeysResponse[1];
      }
      if (pattern === `project:${projectId}:change-impact:table:v2:*`) {
        return myRedisKeysResponse[2];
      }
      if (pattern === `program:${programId}:change-impact:table:v2:*`) {
        return myRedisKeysResponse[3];
      }
      if (pattern === `project:${projectId}:change-impact:table:v3:*`) {
        return myRedisKeysResponse[4];
      }
      if (pattern === `program:${programId}:change-impact:table:v3:*`) {
        return myRedisKeysResponse[5];
      }
    });

    let error
    try{
      await invalidateCITableCache(context, projectId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(redisKeysSpy).toHaveBeenCalledTimes(6);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(1, `project:${projectId}:change-impact:table:v1:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(2, `program:${programId}:change-impact:table:v1:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(3, `project:${projectId}:change-impact:table:v2:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(4, `program:${programId}:change-impact:table:v2:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(5, `project:${projectId}:change-impact:table:v3:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(6, `program:${programId}:change-impact:table:v3:*`);

    expect(redisDelSpy).toHaveBeenCalledWith([
      `project:${projectId}:change-impact:table:v1:123`,
      `program:${programId}:change-impact:table:v1:123`,
      `project:${projectId}:change-impact:table:v2:123`,
      `program:${programId}:change-impact:table:v2:123`,
      `project:${projectId}:change-impact:table:v3:123`,
      `program:${programId}:change-impact:table:v3:123`,
    ]);
  });

  it('should silently error when db throws an error', async () => {
    sequelize.query.mockRejectedValue(new Error('DB error'));
    const contextLogErrorSpy = jest.spyOn(context.log, 'error');
    let error
    try{
      await invalidateCITableCache(context, projectId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(contextLogErrorSpy).toHaveBeenCalled();
  });

  it('should silently error when redis keys throws an error', async () => {
    jest.spyOn(redis, 'keys').mockRejectedValue(new Error('Redis error'))
    const contextLogErrorSpy = jest.spyOn(redis, 'keys');
    let error
    try{
      await invalidateCITableCache(context, projectId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(contextLogErrorSpy).toHaveBeenCalled();
  });

  it('should silently error when redis del throws an error', async () => {
    jest.spyOn(redis, 'del').mockRejectedValue(new Error('Redis error'))
    const contextLogErrorSpy = jest.spyOn(redis, 'keys');
    let error
    try{
      await invalidateCITableCache(context, projectId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(contextLogErrorSpy).toHaveBeenCalled();
  });
});