const { invalidateUserProjProgAccessCache } = require('../../utils/invaldiate-ci-shg-comms-proj-prog-access-cache');
const { redis } = require("../../redis");
const sequelize = require('../../config/database')
jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
      ...originalModule,
      query: jest.fn(),
      QueryTypes: {
          RAW: 'raw',
      },
  }
})

sequelize.query.mockResolvedValue([[{ ProjectUId: '52D9E389-4502-4B6D-B194-C2232BB799ED' }, {ProjectUId : '52D9E389-4502-4B6D-B194-C2232BB799ED'}]])

describe('invalidateUserProjProgAccessCache', () => {
  it('should delete both project and program keys in redis', async () => {
    const myRedisKeysResponse = [['user:project:read:123'], ['user:project:write:123'],['user:program:read:123'], ['user:program:write:123']];
    const redisDelSpy = jest.spyOn(redis, 'del').mockResolvedValue();
    const redisKeysSpy = jest.spyOn(redis, 'keys').mockImplementation(async (pattern) => {
      if (pattern === `user:project:read:*`) {
        return myRedisKeysResponse[0];
      }
      if (pattern === `user:project:write:*`) {
        return myRedisKeysResponse[1];
      }

      if (pattern === `user:program:read:*`) {
        return myRedisKeysResponse[2];
      }
      if (pattern === `user:program:write:*`) {
        return myRedisKeysResponse[3];
      }
      if (pattern === `program:*`) {
        return myRedisKeysResponse[3];
      }
    });

    await invalidateUserProjProgAccessCache('52D9E389-4502-4B6D-B194-C2232BB799ED','PROGRAM');
    expect(redisKeysSpy).toHaveBeenNthCalledWith(1, `user:project:read:*`);
    expect(redisKeysSpy).toHaveBeenNthCalledWith(2, `user:project:write:*`);

    expect(redisDelSpy).toHaveBeenCalledWith([
      'user:project:read:123',
      'user:project:write:123',
    ]);
  });
});