const {CustomError } = require('@cp/common')
const azureController = require('../../http-clear-redis-get/index')
const { redis } = require('../../redis')
jest.mock('../../redis', () => ({
  redis: {
    flushAll: jest.fn(),
  },
}))
jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),

  routeGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req)
      }
      await handler(context, req)
    }),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

describe('Test Case for http-clear-redis-get Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = { }
    context = {
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req,
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario for clear redis', async () => {
    redis.flushAll.mockResolvedValueOnce('OK'); 
    await azureController(context, req)
    
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })


  it('Catch Block Error Handling', async () => {
    redis.flushAll.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

})