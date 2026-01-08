const { InternalError, DataNotFound, BadRequestError } = require('@cp/common')
const handler = require('../../http-userinfo-template-get/index')
const {
  getUserInfoData,
  userTemplateExport
} = require('../../controller/UserController')
const { contentTypeFile } = require('../../http-userinfo-template-get/index.js'); 
const { InvalidParamError } = require('@cp/common/src/errors')
const {TEMPLATE_QUERY_TYPE } = require('../../config/constant.js');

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
      const { error } = schema.validate(req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});
const sequelize = require("../../config/mockSequelize")

jest.mock('../../controller/UserController', () => ({
  ...jest.requireActual('../../controller/UserController'),
  getUserInfoData: jest.fn(() => ({})),
  userTemplateExport: jest.fn(() => Buffer.from(Buffer.from('template'))),  
  insertUserinfoTemplateBulkDownloadHistory: jest.fn(),
}))

describe('http-userinfo-template-get', () => {
  let context, req
  beforeEach(() => {
    req = {
      query: {
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        queryType: 'raw'
      }
    }

    context = {
      req,
      res: {},
      userInfoUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario for raw data', async () => {
    await handler(context, req)

    expect(getUserInfoData).toHaveBeenCalledWith(req.query.clientId, context.userInfoUId)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('success scenario for excel sheet', async () => {
    req.query.queryType = 'excel'    
    await handler(context, req)
    expect(userTemplateExport).toHaveBeenCalledWith({ clientId: req.query.clientId, userInfoUId: context.userInfoUId })
    expect(context.res).toHaveProperty('body')
  })

  it('should set response headers when buffer is passed and queryType is EXCEL', async () => {
    req.query.queryType = 'excel'
    const context = {
      req: {
        query: {
          queryType: TEMPLATE_QUERY_TYPE.EXCEL,
          clientId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF1',
        },
      },
      res: {
        body: Buffer.from('504b03040a0000000800000021ec513116c6140200005a0b0000130000005b436f6e74656e745f54797065735d2e786d6ccd...', 'hex'),
        headers: { 'Content-Type': 'application/vnd.ms-excel',
          'Content-Disposition': `attachment; filename=Userinfo_ClientName`},
      },
    };

    const sequelizeQueryMock = jest.fn().mockResolvedValue([[{ name: 'ClientName' }]]);
    sequelize.query = sequelizeQueryMock;
    await contentTypeFile(context);
    expect(context.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
    expect(context.res.headers['Content-Disposition']).toContain('Userinfo_ClientName');
  });

  it('should throw 404 when id is not found', async () => {
    getUserInfoData.mockRejectedValue(new DataNotFound())
    await expect(handler(context, req)).rejects.toThrow(DataNotFound)
  })

  it('should throw 500 when error is unknown', async () => {
    getUserInfoData.mockRejectedValue(new Error())
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })

  it('should throw 422 when passed invalid clientId data type', async () => {
    req.query.clientId = 123
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('should handle missing clientId parameters', async () => {
    delete req.query.clientId
    await expect(handler(context, req)).rejects.toThrow(BadRequestError)
  })

  it('should handle missing userInfoUId in context', async () => {
    delete context.userInfoUId
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })

})