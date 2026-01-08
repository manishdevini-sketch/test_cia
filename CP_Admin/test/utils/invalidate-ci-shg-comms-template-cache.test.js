const { redis } = require('../../redis')
const {
  stakeholderTemplateRedisKeyAccessPattern,
  changeImpactTemplateRedisKeyAccessPattern,
  communicationTemplateRedisKeyAccessPattern,
} = require('../../utils/redis-key')
const {
  invalidateSgCommCiTemplateCache,
  invalidateCiTemplateCache,
} = require('../../utils/invalidate-ci-shg-comms-template-cache.js')

jest.mock('../../redis')
jest.mock('../../utils/redis-key')


describe('invalidateSgCommCiTemplateCache', () => {

const mockClientId = 'abc123'

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should invalidate the cache for SG COMM CI template', async () => {
    
    // Mock redis keys
    redis.keys
      .mockResolvedValueOnce([
        'stakeholderTemplateRedisKey1',
        'stakeholderTemplateRedisKey2',
      ])
      .mockResolvedValueOnce([
        'changeImpactTemplateRedisKey1',
        'changeImpactTemplateRedisKey2',
      ])
      .mockResolvedValueOnce([
        'communicationTemplateRedisKey1',
        'communicationTemplateRedisKey2',
      ])

    await invalidateSgCommCiTemplateCache(mockClientId)

    // Check if redis keys were fetched correctly
    expect(redis.keys).toHaveBeenCalledWith(
      stakeholderTemplateRedisKeyAccessPattern(mockClientId)
    )
    expect(redis.keys).toHaveBeenCalledWith(
      changeImpactTemplateRedisKeyAccessPattern(mockClientId)
    )
    expect(redis.keys).toHaveBeenCalledWith(
      communicationTemplateRedisKeyAccessPattern(mockClientId)
    )

    // Check if redis.del was called correctly
    expect(redis.del).toHaveBeenCalledWith([
      'stakeholderTemplateRedisKey1',
      'stakeholderTemplateRedisKey2',
    ])
    expect(redis.del).toHaveBeenCalledWith([
      'changeImpactTemplateRedisKey1',
      'changeImpactTemplateRedisKey2',
    ])
    expect(redis.del).toHaveBeenCalledWith([
      'communicationTemplateRedisKey1',
      'communicationTemplateRedisKey2',
    ])
  })

  it('should invalidate the cache for CI template', async () => {
    
    // Mock redis keys
    redis.keys
    .mockResolvedValueOnce([
        'changeImpactTemplateRedisKey3',
        'changeImpactTemplateRedisKey4',
      ])

    await invalidateCiTemplateCache(mockClientId)

    // Check if redis keys were fetched correctly
    expect(redis.keys).toHaveBeenCalledWith(
      changeImpactTemplateRedisKeyAccessPattern(mockClientId)
    )

    // Check if redis.del was called correctly
    expect(redis.del).toHaveBeenCalledWith([
      'changeImpactTemplateRedisKey3',
      'changeImpactTemplateRedisKey4',
    ])
  })

})
