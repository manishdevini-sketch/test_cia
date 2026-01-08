const { invalidateCITableCache } = require ("../../utils/invalidate-ci-table-cache");
const { redis } = require("../../redis");
const { ProjectModel } = require("../../models/Project.model");

const context = {
    log: { error: jest.fn() },
};
const programId = 'myProgramId';
const projectId = 'myProjectId';
jest.mock('../../models/Project.model', () => {
    const mockSequelize = require('../mock-sequelize');
    const ProjectModel = mockSequelize.define('Project', {
          uid: projectId,
          programUId: programId,
    });
    ProjectModel.findByPk = async (id) => {
      return ProjectModel.findOne({
        where: {
          uid: id
        }
      })
    }
    return {
        ProjectModel
    };
});

describe('invalidateCITableCache', () => {
  it('should delete both project and program keys in redis', async () => {
    const myRedisKeysResponse = [[`project:${projectId}:change-impact:table:v1:123`], [`program:${programId}:change-impact:table:v1:123`], [`project:${projectId}:change-impact:table:v2:123`], [`program:${programId}:change-impact:table:v2:123`], [`project:${projectId}:change-impact:table:v3:123`], [`program:${programId}:change-impact:table:v3:123`], [`project:${projectId}:change-impact:table:v4:123`], [`program:${programId}:change-impact:table:v4:123`]];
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
      if (pattern === `project:${projectId}:change-impact:table:v4:*`) {
        return myRedisKeysResponse[6];
      }
      if (pattern === `program:${programId}:change-impact:table:v4:*`) {
        return myRedisKeysResponse[7];
      }
    });

    let error
    try{
      await invalidateCITableCache(context, projectId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(redisKeysSpy).toHaveBeenCalledTimes(8);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(1, `project:${projectId}:change-impact:table:v1:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(2, `program:${programId}:change-impact:table:v1:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(3, `project:${projectId}:change-impact:table:v2:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(4, `program:${programId}:change-impact:table:v2:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(5, `project:${projectId}:change-impact:table:v3:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(6, `program:${programId}:change-impact:table:v3:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(7, `project:${projectId}:change-impact:table:v4:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(8, `program:${programId}:change-impact:table:v4:*`);


    expect(redisDelSpy).toHaveBeenCalledWith([
      `project:${projectId}:change-impact:table:v1:123`,
      `program:${programId}:change-impact:table:v1:123`,
      `project:${projectId}:change-impact:table:v2:123`,
      `program:${programId}:change-impact:table:v2:123`,
      `project:${projectId}:change-impact:table:v3:123`,
      `program:${programId}:change-impact:table:v3:123`,
      `project:${projectId}:change-impact:table:v4:123`,
      `program:${programId}:change-impact:table:v4:123`,
    ]);
    
  });

  it('should silently error when db throws an error', async () => {
    jest.spyOn(ProjectModel, 'findByPk').mockRejectedValue(new Error('DB error'));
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