const {
  BadRequestError,
  InternalError,
  InvalidParamError,
} = require('@cp/common')
const { getStakeholdersLevelsAndProjectDetails } = require('../../services/stakeholder.service')
const handler = require('../../http-stakeholders-levels-get')

jest.mock('../../config/database', () => require('../mock-sequelize'))

jest.mock('../../services/stakeholder.service', () => ({
  getStakeholdersLevelsAndProjectDetails: jest.fn(),
}))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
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
      const { error } = schema.validate(req.query)
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for http-stakeholders-get Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: { error: jest.fn() },
      res: { body: {} },
    }
    req = { query: { clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714' } }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    getStakeholdersLevelsAndProjectDetails.mockResolvedValue([
      {
        "level01_shg": [
            {
                "uuid": "C8173FA9-04B3-4CA3-8B97-B9E0DCED69EE",
                "name": "A1"
            }
        ],
        "level02_shg": [
            {
                "uuid": "6D1EFBD5-3F42-442D-8529-940FBE18ABDC",
                "name": "B1"
            }
        ],
        "level03_shg": [
            {
                "uuid": "212DFC62-514A-4289-9FB3-3C30263CA1E5",
                "name": "C1"
            }
        ],
        "level04_shg": {
            "uuid": "FEDF0DDB-9E7C-4F51-B04C-6104DA7D8218",
            "name": "Stakeholder80",
            "program": {
                "uuid": "895D390A-0478-4529-A997-3104AA425848",
                "name": "Oracle"
            },
            "project": {
                "uuid": "79C2F42F-6C36-4466-865F-E009FB79E260",
                "name": "draft title 001"
            }
        }
    },
    ])

    await handler(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('schema - empty client id', async () => {
    req.query.clientId = ''
    expect(handler(context, req)).rejects.toThrow(BadRequestError)
  })

  it('schema - invalid client id type', async () => {
    req.query.clientId = 123
    expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('catch Block error handling', async () => {
    getStakeholdersLevelsAndProjectDetails.mockRejectedValue(new Error())
    let error

    try {
      await handler(context, req)
    } catch (e) {
      error = e
    }

    expect(error).toBeInstanceOf(InternalError)
  })
})
