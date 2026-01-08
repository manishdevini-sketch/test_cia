const { invalidateUserProjectAccessCache } = require('../../utils/invaldiate-user-project-access-cache');
const { redis } = require("../../redis");

const context = {
    log: { error: jest.fn() },
};

describe('invalidateUserProjectAccessCache', () => {
  it('should delete both project and program keys in redis', async () => {
    const myRedisKeysResponse = [['user:project:read:123'], ['user:project:write:123']];
    const redisDelSpy = jest.spyOn(redis, 'del').mockResolvedValue();
    const redisKeysSpy = jest.spyOn(redis, 'keys').mockImplementation(async (pattern) => {
      if (pattern === `user:project:read:*`) {
        return myRedisKeysResponse[0];
      }
      if (pattern === `user:project:write:*`) {
        return myRedisKeysResponse[1];
      }
    });

    let error
    try{
      await invalidateUserProjectAccessCache(context);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(redisKeysSpy).toHaveBeenCalledTimes(2);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(1, `user:project:read:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(2, `user:project:write:*`);

    expect(redisDelSpy).toHaveBeenCalledWith([
      'user:project:read:123',
      'user:project:write:123',
    ]);
  });

  it('should silently error when redis keys throws an error', async () => {
    jest.spyOn(redis, 'keys').mockRejectedValue(new Error('Redis error'))
    let error
    try{
      await invalidateUserProjectAccessCache(context);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
  });

  it('should silently error when redis del throws an error', async () => {
    jest.spyOn(redis, 'del').mockRejectedValue(new Error('Redis error'))
    const redisKeysSpy = jest.spyOn(redis, 'keys').mockResolvedValue(['a-key']);
    let error
    try{
      await invalidateUserProjectAccessCache(context);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(redisKeysSpy).toHaveBeenCalled();
  });
});