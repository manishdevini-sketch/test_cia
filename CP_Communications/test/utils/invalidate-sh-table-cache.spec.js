const { redis } = require('../../redis.js');
const { asyncAwaitHandler } = require('../../utils/async-await-handler.js');
const {
  allStakeholderTableV1RedisKeys,
  allStakeholderTableV2RedisKeys,
} = require('../../utils/redis-key.js');
const { invalidateSHTableCache } = require('../../utils/invalidate-sh-table-cache.js');
const sequelize = require('../../config/database.js');

jest.mock('../../redis');
jest.mock('../../config/database.js');
jest.mock('../../utils/async-await-handler');
jest.mock('../../utils/redis-key');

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

describe('invalidateSHTableCache', () => {
  const mockClientId = 'mockClientId';
  const mockProjectId = 'mockProjectId';
  const mockProgramId = 'mockProgramId';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should invalidate the cache for stakeholder tables', async () => {
    // Mock asyncAwaitHandler to return a successful DB response
    asyncAwaitHandler.mockResolvedValue({
      error: null,
      response: [[{ ProgramUId: mockProgramId }]]
    });

    // Mock sequelize query
    sequelize.query = jest.fn().mockResolvedValueOnce([[{ ProgramUId: mockProgramId }]]);

    // Mock redis keys
    redis.keys
      .mockResolvedValueOnce(['stakeholderV1ProgramKey1', 'stakeholderV1ProgramKey2'])
      .mockResolvedValueOnce(['stakeholderV2ProgramKey1', 'stakeholderV2ProgramKey2'])
      .mockResolvedValueOnce(['stakeholderV1ProjectKey1', 'stakeholderV1ProjectKey2'])
      .mockResolvedValueOnce(['stakeholderV2ProjectKey1', 'stakeholderV2ProjectKey2']);

    await invalidateSHTableCache(mockClientId, mockProjectId);

    // Check if redis keys were fetched correctly
    expect(redis.keys).toHaveBeenCalledWith(allStakeholderTableV1RedisKeys('Program', mockProgramId));
    expect(redis.keys).toHaveBeenCalledWith(allStakeholderTableV2RedisKeys('Program', mockProgramId));
    expect(redis.keys).toHaveBeenCalledWith(allStakeholderTableV1RedisKeys('Project', mockProjectId));
    expect(redis.keys).toHaveBeenCalledWith(allStakeholderTableV2RedisKeys('Project', mockProjectId));

    // Check if redis.del was called correctly
    expect(redis.del).toHaveBeenCalledWith(['stakeholderV1ProgramKey1', 'stakeholderV1ProgramKey2']);
    expect(redis.del).toHaveBeenCalledWith(['stakeholderV2ProgramKey1', 'stakeholderV2ProgramKey2']);
    expect(redis.del).toHaveBeenCalledWith(['stakeholderV1ProjectKey1', 'stakeholderV1ProjectKey2']);
    expect(redis.del).toHaveBeenCalledWith(['stakeholderV2ProjectKey1', 'stakeholderV2ProjectKey2']);
  });
});
