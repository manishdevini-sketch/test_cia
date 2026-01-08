const { InternalError } = require('@cp/common')
const {
  getProgramProjectListForMegaMenuV2,
} = require('../../controller/ProgramProjectListForMegaMenu')
const azureController = require('../../http-programs-projects-megamenu-get-v2/index')

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('../../controller/ProgramProjectListForMegaMenu', () => ({
  getProgramProjectListForMegaMenuV2: jest.fn(),
}))



jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(),
  retrieveClientUIdFromProjectUId: jest.fn(),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req)
      }
      await handler(context, req)
    }),
}))

describe('Test Case for http-programs-projects-megamenu-get GET Azure Func', () => {
  let context
  let req
  beforeEach(() => {
    context = {
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    }
    req = { query: { userInfoUId: '70247FCD-7ABC-41E2-8C33-81A8158BD714' } }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    getProgramProjectListForMegaMenuV2.mockResolvedValue([])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Catch Block Error Handling', async () => {
    getProgramProjectListForMegaMenuV2.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })
})
