const {
  CustomError,
  InternalError,
  BadRequestError,
  DataNotFound,
} = require('@cp/common')
const Constant = require('../../config/constant')

const sequelize = require("../../config/mockSequelize")
const { contentTypeFile } = require('../../http-organization-template-get-v2/index.js'); 


const { getOrgData,templateExportv2 } = require('../../controller/OrganizationController')

jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    literal: jest.fn(),
    fn: jest.fn(),
    define: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});


jest.mock('../../controller/OrganizationController', () => ({
//  ...jest.requireActual('@cp/common'),
templateExportv2: jest.fn(() => {return {fileBuffer: Buffer.from(Buffer.from('template'))}}),
   getOrgData: jest.fn(),
}))


const azureController = require('../../http-organization-template-get-v2/index')

const { errorMsg } = require('../../config/constant')

jest.mock('../../config/database', () => require('../../config/mockSequelize'))
jest.mock('@cp/common/src/middleware/auth', () =>
  jest.fn((ctx) => {
      ctx.email = 'johndoe@cmp.com'
  })
)

jest.mock('@cp/common/src/logger', () =>
  jest.fn()
)

jest.mock('@cp/common/src/webjobAppInsightLogger', () =>
jest.fn()
)

jest.mock('@cp/common/src/middleware/auth', () =>
  jest.fn((ctx) => {
      ctx.email = 'johndoe@cmp.com'
  })
)

jest.mock('@cp/common/src/logger', () =>
  jest.fn()
)

jest.mock('@cp/common/src/webjobAppInsightLogger', () =>
jest.fn()
)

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
      const { error } = schema.validate(context.req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for http-templates-get GET Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = {
      query: {
        clientId: 'f086211b-d1be-4605-95e4-bb06d382df8a',
        queryType: 'raw',
      },
    }

    context = {
      log: { info: jest.fn() },
      res: { status: {}, body: {} },
      req,
      clientId: 'f086211b-d1be-4605-95e4-bb06d382df8a',
      userInfoUId: '',
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    getOrgData.mockResolvedValue({
      Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895001',
      level01Name: 'Level1',
      Level02UId: '4F15FEB5-E5AE-48F2-A710-33D321895002',
      level02Name: 'Level2',
      Level03UId: '4F15FEB5-E5AE-48F2-A710-33D321895003',
      level03Name: 'Level3',
      Level04UId: '4F15FEB5-E5AE-48F2-A710-33D321895004',
      level04Name: 'Level4',
    })
    await azureController(context, req)
    //Assertion
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })


  it('Success Scenario excel', async () => {
    context.req.query.queryType=Constant.TEMPLATE_QUERY_TYPE.EXCEL;
    await azureController(context, req)
    //Assertion
    expect(templateExportv2).toHaveBeenCalledWith({clientId: context.clientId, userInfoUId: context.userInfoUId})
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toBeInstanceOf(Buffer)
  })

  it('should set response headers when buffer is passed and queryType is EXCEL', async () => {
    req.query.queryType = 'excel'
    const context = {
      req: {
        query: {
          queryType: Constant.TEMPLATE_QUERY_TYPE.EXCEL,
          clientId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF1',
        },
      },
      res: {
        body: Buffer.from('504b03040a0000000800000021ec513116c6140200005a0b0000130000005b436f6e74656e745f54797065735d2e786d6ccd...', 'hex'),
        headers: { 'Content-Type': 'application/vnd.ms-excel',
          'Content-Disposition': `attachment; filename=Organization_ClientName`},
      },
    };

const sequelizeQueryMock = jest.fn().mockResolvedValue([[{ name: 'TestClient' }]]);
sequelize.query = sequelizeQueryMock;
    await contentTypeFile(context);
    expect(context.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
    expect(context.res.headers['Content-Disposition']).toContain('TestClient.xlsm');
  });

  it('Schema Error scenario', async () => {
    context.req.query.clientId = ''
    expect(azureController(context)).rejects.toThrow(BadRequestError)
  })

  it('Catch Block Error Handling', async () => {
    context.req.query.clientId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    getOrgData.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Catch Block Error Handling excel', async () => {
    context.req.query.clientId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    context.req.query=Constant.TEMPLATE_QUERY_TYPE.EXCEL;
    templateExportv2.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(Error)
  })

  it('Catch Block Error Handling for DataNotFound', async () => {
    getOrgData.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(DataNotFound)
  })



})

