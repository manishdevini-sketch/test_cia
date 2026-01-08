const { InternalError, DataNotFound } = require('@cp/common')
const handler = require('../../http-tgps-template-get_v2')
const { tgpsTemplateExportV2 } = require('../../controller/TGPSController')
const { InvalidParamError, BadRequestError } = require('@cp/common/src/errors')

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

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

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

jest.mock('../../controller/TGPSController', () => ({
  ...jest.requireActual('../../controller/TGPSController'),
  tgpsTemplateExportV2: jest.fn(() => {return {fileBuffer: Buffer.from(Buffer.from('template'))}}),
  insertTgpsBulkDownloadHistory: jest.fn(),
}))

describe('http-tgps-template-get', () => {
  let context, req

  beforeEach(() => {
    req = {
      query: {
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
      },
    }
    context = {
      clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
      userInfoUId: '',
      req,
      res: {},
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })



  it('success scenario for excel sheet', async () => {
    await handler(context, req)

    expect(tgpsTemplateExportV2).toHaveBeenCalledWith({clientId: context.clientId})
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toBeInstanceOf(Buffer)
  })


  it('should throw 404 when id is not found', async () => {
    tgpsTemplateExportV2.mockRejectedValue(new DataNotFound())
    await expect(handler(context, req)).rejects.toThrow(DataNotFound)
  })

  it('should throw 500 when error is unknown', async () => {
    tgpsTemplateExportV2.mockRejectedValue(new Error())
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })

  it('should throw 422 when passed incorrect clientId data type', async () => {
    req.query.clientId = 123;
    
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('should throw 400 when additional key is provided', async () => {
    req.query = {queryType: 'excel'}
    
    await expect(handler(context, req)).rejects.toThrow(BadRequestError)
  })
})
