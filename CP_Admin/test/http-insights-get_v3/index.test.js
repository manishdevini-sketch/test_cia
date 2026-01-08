const { CustomError, InternalError, InvalidParamError } = require('@cp/common')
const {
  getProgramProjectInsightsV3,
} = require('../../controller/ProgramProjectInsightController')
const azureController = require('../../http-insights-get-v3/index')
const { errorMsg } = require('../../config/constant')
const { BadRequestError } = require('@cp/common/src/errors')

jest.mock('../../controller/ProgramProjectInsightController', () => ({
  getProgramProjectInsightsV3: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
    ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
    ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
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

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        id: context.req.query.id,
        level: context.req.query.level,
        type: context.req.query.type,
      })
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for ProgramProjectInsights(http-insights-get) GET Azure Func', () => {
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

    req = {
      query: {
        level: 'PROJECT',
        id: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        type: 'project',
      },
    }

    context.req.query.id = 'FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B'
    context.req.query.level = 'PROJECT'
    context.req.query.type = 'project'
  })

  afterEach(() => {
    jest.clearAllMocks()
  })
  
  it("Success Scenario", async () => {
    getProgramProjectInsightsV3.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });
  it('Schema Error scenario', async () => {
    context.req.query.level = ''

    expect(azureController(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('Catch Block Error Handling', async () => {

    getProgramProjectInsightsV3.mockRejectedValue(
      new Error('Internal Error Occured')
    )

    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Catch Block Error Handling for custom error', async () => {

    getProgramProjectInsightsV3.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    )

    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block Error Handling for Internal error', async () => {
    getProgramProjectInsightsV3.mockRejectedValue(
      new Error({status: true})
    )

    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Catch Block Error Handling for bad request error', async () => {
    getProgramProjectInsightsV3.mockRejectedValue(
      new BadRequestError('test')
    )
    
    req = {
      query: {
        level: 'PROJECT',
        id: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        type: 'project',
        extra: ''
      },
    }

    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
})
