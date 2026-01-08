const { redis } = require('../../redis')
const { asyncAwaitHandler } = require('../../utils/async-await-handler')
const {
  allStakeholderTableV1RedisKeys,
  allStakeholderTableV2RedisKeys,
  allStakeholderTableV3RedisKeys,
} = require('../../utils/redis-key')
const {
  invalidateSHTableCache,
} = require('../../utils/invalidate-sh-table-cache.js')
const sequelize = require('../../config/database.js')

jest.mock('../../redis')
jest.mock('../../config/database.js')
jest.mock('../../utils/async-await-handler')
jest.mock('../../utils/redis-key')

jest.mock('../../config/database.js', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select',
    },
  }
})

describe('invalidateSHTableCache', () => {
  const mockClientId = 'mockClientId'
  const mockProjectId = 'mockProjectId'
  const mockProgramId = 'mockProgramId'

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should invalidate the cache for stakeholder tables', async () => {
    // Mock asyncAwaitHandler to return a successful DB response
    asyncAwaitHandler.mockResolvedValue({
      error: null,
      response: [[{ ProgramUId: mockProgramId }]],
    })

    // Mock sequelize query
    sequelize.query = jest
      .fn()
      .mockResolvedValueOnce([[{ ProgramUId: mockProgramId }]])

    // Mock redis keys
    redis.keys
      .mockResolvedValueOnce([
        'stakeholderV1ProgramKey1',
        'stakeholderV1ProgramKey2',
      ])
      .mockResolvedValueOnce([
        'stakeholderV2ProgramKey1',
        'stakeholderV2ProgramKey2',
      ])
      .mockResolvedValueOnce([
        'stakeholderV3ProgramKey1',
        'stakeholderV3ProgramKey2',
      ])
      .mockResolvedValueOnce([
        'stakeholderV1ProjectKey1',
        'stakeholderV1ProjectKey2',
      ])
      .mockResolvedValueOnce([
        'stakeholderV2ProjectKey1',
        'stakeholderV2ProjectKey2',
      ])
      .mockResolvedValueOnce([
        'stakeholderV3ProjectKey1',
        'stakeholderV3ProjectKey2',
      ])

    await invalidateSHTableCache(mockClientId, mockProjectId)

    // Check if redis keys were fetched correctly
    expect(redis.keys).toHaveBeenCalledWith(
      allStakeholderTableV1RedisKeys('Program', mockProgramId)
    )
    expect(redis.keys).toHaveBeenCalledWith(
      allStakeholderTableV2RedisKeys('Program', mockProgramId)
    )
    expect(redis.keys).toHaveBeenCalledWith(
      allStakeholderTableV3RedisKeys('Program', mockProgramId)
    )
    expect(redis.keys).toHaveBeenCalledWith(
      allStakeholderTableV1RedisKeys('Project', mockProjectId)
    )
    expect(redis.keys).toHaveBeenCalledWith(
      allStakeholderTableV2RedisKeys('Project', mockProjectId)
    )
    expect(redis.keys).toHaveBeenCalledWith(
      allStakeholderTableV3RedisKeys('Project', mockProjectId)
    )

    // Check if redis.del was called correctly
    expect(redis.del).toHaveBeenCalledWith([
      'stakeholderV1ProgramKey1',
      'stakeholderV1ProgramKey2',
    ])
    expect(redis.del).toHaveBeenCalledWith([
      'stakeholderV2ProgramKey1',
      'stakeholderV2ProgramKey2',
    ])
    expect(redis.del).toHaveBeenCalledWith([
      'stakeholderV3ProgramKey1',
      'stakeholderV3ProgramKey2',
    ])
    expect(redis.del).toHaveBeenCalledWith([
      'stakeholderV1ProjectKey1',
      'stakeholderV1ProjectKey2',
    ])
    expect(redis.del).toHaveBeenCalledWith([
      'stakeholderV2ProjectKey1',
      'stakeholderV2ProjectKey2',
    ])
    expect(redis.del).toHaveBeenCalledWith([
      'stakeholderV3ProjectKey1',
      'stakeholderV3ProjectKey2',
    ])
  })
})
