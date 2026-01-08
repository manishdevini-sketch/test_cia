const { InternalError, DataNotFound, IDS_LEVEL } = require('@cp/common')
const handler = require('../../http-locations-template-get-v2/index.js')
const {
  getLocationsDownloadData,
  templateExportv2,
} = require('../../controller/LocationsController.js')
const { contentTypeFile } = require('../../http-locations-template-get-v2/index.js'); 
const { InvalidParamError, BadRequestError, ForbiddenError } = require('@cp/common/src/errors')

jest.mock('../../config/database', () => require('../../config/mockSequelize.js'))
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    define:jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});
const sequelize = require("../../config/mockSequelize.js")
const constant = require('../../config/constant.js');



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

jest.mock('../../controller/LocationsController', () => ({
  ...jest.requireActual('../../controller/LocationsController'),
  getLocationsDownloadData: jest.fn(() => ({})),
  templateExportv2: jest.fn(() => {return {fileBuffer: Buffer.from(Buffer.from('template'))}}),
}))


describe('http-locations-template-get', () => {
  let context, req

  beforeEach(() => {
    req = {
      query: {
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        queryType: 'raw'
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

  it('success scenario for raw data', async () => {
    await handler(context, req)

    expect(getLocationsDownloadData).toHaveBeenCalledWith(context.clientId, context.userInfoUId)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('success scenario for excel sheet', async () => {
    req.query.queryType = 'excel'
    await handler(context, req)

    expect(templateExportv2).toHaveBeenCalledWith({clientId: context.clientId, userInfoUId: context.userInfoUId})
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toBeInstanceOf(Buffer)
  })

  it('should set response headers when buffer is passed and queryType is EXCEL', async () => {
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
          'Content-Disposition': `attachment; filename=Locations_ClientName`},
      },
    };

const sequelizeQueryMock = jest.fn().mockResolvedValue([[{ name: 'ClientName' }]]);
sequelize.query = sequelizeQueryMock;
    await contentTypeFile(context);
    expect(context.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
    expect(context.res.headers['Content-Disposition']).toContain('Locations_ClientName');
  });

  it('should throw 404 when id is not found', async () => {
    getLocationsDownloadData.mockRejectedValue(new DataNotFound())
    await expect(handler(context, req)).rejects.toThrow(DataNotFound)
  })

  it('should throw 500 when error is unknown', async () => {
    getLocationsDownloadData.mockRejectedValue(new Error())
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })

  it('should throw 422 when passed incorrect clientId data type', async () => {
    req.query.clientId = 123;
    
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('should throw 400 when passed incorrect clientId data type', async () => {
    req.query = {queryType: 'excel'}
    
    await expect(handler(context, req)).rejects.toThrow(BadRequestError)
  })
})
