const { Redis } = require('../../../src/redis')

jest.mock('redis', () => {
  const originalModule = jest.requireActual('redis')
  return {
    ...originalModule,
    createClient: jest.fn(() => ({
      on: jest.fn().mockReturnThis(),
      connect: jest.fn(),
      set: jest.fn(() => 'OK'),
      get: jest.fn(() => 'sample-data'),
      del: jest.fn(() => 'OK'),
      keys: jest.fn(() => ['key-1', 'key-2']),
      isReady: true,
    })),
    commandOptions: jest.fn(),
  }
})

describe('Redis', () => {
  const redisClient = new Redis({
    REDIS_HOST: 'localhost',
    REDIS_PASSWORD: 'password',
    REDIS_PORT: 6379,
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  test('should be an instance of Redis', () => {
    expect(redisClient).toBeInstanceOf(Redis)
  })

  test('should have set method', () => {
    expect(typeof redisClient.set).toBe('function')
  })

  test('should have get method', () => {
    expect(typeof redisClient.get).toBe('function')
  })

  test('should have del method', () => {
    expect(typeof redisClient.del).toBe('function')
  })

  test('should store cache with key and value pair', async () => {
    const key = 'sample-key'
    const value = 'sample-value'
    const result = await redisClient.set(key, value)
    await expect(result).toEqual('OK')
  })

  test('should get cache value by key', async () => {
    const key = 'sample-key'
    const result = await redisClient.get(key)
    await expect(result).toEqual('sample-data')
  })

  test('should delete cache value by key', async () => {
    const key = 'sample-key'
    const result = await redisClient.del(key)
    await expect(result).toEqual('OK')
  })

  test('should delete cache value by array of keys', async () => {
    const keys = ['sample-key-1', 'sample-key-2']
    const result = await redisClient.del(keys)
    await expect(result).toEqual('OK')
  })

  test('should search keys by pattern', async () => {
    const pattern = 'key-*'
    const result = await redisClient.keys(pattern)
    await expect(result).toEqual(['key-1', 'key-2'])
  })
})

