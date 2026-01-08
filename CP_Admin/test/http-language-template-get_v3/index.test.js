const { InternalError, DataNotFound, IDS_LEVEL } = require('@cp/common')
const handler = require('../../http-language-template-get-v3')
const {
  getLanguageDownloadDataV2,
  templateExport2,
} = require('../../controller/LanguageController')
const { InvalidParamError,BadRequestError,ForbiddenError } = require('@cp/common/src/errors')
const constant = require('../../config/constant.js');
jest.mock('../../config/database', () => require('../../config/mockSequelize'))

const sequelize = require("../../config/mockSequelize")
const { contentTypeFile } = require('../../http-language-template-get-v3/index.js');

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

jest.mock('../../controller/LanguageController', () => ({
  ...jest.requireActual('../../controller/LanguageController'),
  getLanguageDownloadDataV2: jest.fn(() => ({})),
  templateExport2: jest.fn(() => Buffer.from(Buffer.from('template'))),
  insertLanguageBulkDownloadHistory : jest.fn(),
}))

describe('http-language-template-get', () => {
  let context, req

  beforeEach(() => {
    req = {
      query: {
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        queryType: 'raw'
      },
    }
    context = {
      req,
      res: {},
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario for raw data', async () => {
    await handler(context, req)

    expect(getLanguageDownloadDataV2).toHaveBeenCalledWith(req.query.clientId)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('success scenario for excel sheet', async () => {
    req.query.queryType = 'excel'
    await handler(context, req)

    expect(templateExport2).toHaveBeenCalledWith(req.query.clientId)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toBeInstanceOf(Buffer)
  })


  it('should set the correct headers for EXCEL query type', async () => {
    req.query.queryType = 'excel'
    const context = {
      req: {
        query: {
          queryType: constant.TEMPLATE_QUERY_TYPE.EXCEL,
          clientId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF1',
        },
      },
      res: {
        body: Buffer.from('504b03040a0000000800000021ec513116c6140200005a0b0000130000005b436f6e74656e745f54797065735d2e786d6ccd...', 'hex'),
        headers: { 'Content-Type': 'application/vnd.ms-excel',
          'Content-Disposition': `attachment; filename=Languages_ClientName`},
      },
    };

const sequelizeQueryMock = jest.fn().mockResolvedValue([[{ Name: 'ClientName' }]]);
sequelize.query = sequelizeQueryMock;
    await contentTypeFile(context);
    expect(context.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
    expect(context.res.headers['Content-Disposition']).toContain('attachment; filename=Languages_ClientName.xlsm');
  });

  it('should throw 404 when id is not found', async () => {
    getLanguageDownloadDataV2.mockRejectedValue(new DataNotFound())
    await expect(handler(context, req)).rejects.toThrow(DataNotFound)
  })

  it('should throw 500 when error is unknown', async () => {
    getLanguageDownloadDataV2.mockRejectedValue(new Error())
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })

  it('should throw 422 when passed incorrect clientId data type', async () => {
    req.query.clientId = 123;
    
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  })
  
})
