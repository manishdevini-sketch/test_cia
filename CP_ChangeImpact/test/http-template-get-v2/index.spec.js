const {
  BadRequestError,
  CustomError,
  DataNotFound,
  ForbiddenError,
  InternalError,
  InvalidParamError,
} = require('@cp/common')
const changeImpactDownloadController = require('../../controller/ChangeImpactDownloadController')
const { context: defaultContext } = require('../defaults')
const handler = require('../../http-template-get-v2')
const { contentTypeFile } = require('../../http-template-get-v2/index.js'); 
jest.mock('../../controller/ChangeImpactDownloadController', () => ({
  ...jest.requireActual('../../controller/ChangeImpactDownloadController'),
  templateExportV2: jest.fn(),
  insertBulkDownloadHistory: jest.fn(),
  getChangeImpactsData: jest.fn(),
}))

jest.mock('../../config/database', () => require('../mock-sequelize.js'))

jest.mock("../../config/mssqldatabase", () => require("../../config/mockMSSQL"));


jest.mock('../../config/mssqldatabase', () => ({
  ...jest.requireActual('../../config/mockMSSQL'),
  executeQuery: jest.fn().mockImplementation((query) => {
    const data = query.split(" ");
    if (data.includes("project"))
    return [{ name: 'projectName', programUID: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF2' }];
    return [{ name: 'programName' }];
  }),
  getRequest: jest.fn()
}));

jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../mock-sequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});
const sequelize = require("../mock-sequelize.js");
const { getRequest } = require('../../config/mssqldatabase.js');

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.projectId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    ctx.clientId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { query: { projectId: '', clientId: '' } })
    props.getLevel()
    return jest.fn()
  }),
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
  AzureBlobService: jest.fn(),
}))

jest.mock('@senacor/azure-function-middleware', () => ({
  ...jest.requireActual('@senacor/azure-function-middleware'),
  __esModule: true,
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

describe('Test Case for http-template-get Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = {
      query: {
        projectId: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
        clientId: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B'
      },
    }
    context = {
      ...defaultContext,
      req,
      res: {},
    }

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockReturnValue(mockRequest);    

  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should set response headers when buffer is passed and queryType is EXCEL', async () => {
    const ctx = {
      req: {
        query: {
          projectId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF1',
          clientId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF1',
        },
        projectName:'projectName'
      },
      res: {
        body: Buffer.from('504b03040a0000000800000021ec513116c6140200005a0b0000130000005b436f6e74656e745f54797065735d2e786d6ccd...', 'hex'),
        headers: { 'Content-Type': 'application/vnd.ms-excel',
          'Content-Disposition': `attachment; filename=ChangeImpacts_projectName`},
      },
    };

    await contentTypeFile(ctx);
    expect(ctx.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
    expect(ctx.res.headers['Content-Disposition']).toContain('ChangeImpacts_projectName');
  });

  it('Success Scenario', async () => {
    jest
      .spyOn(changeImpactDownloadController, 'templateExport')
      .mockResolvedValue({ fileBuffer: '' })
    jest
      .spyOn(changeImpactDownloadController, 'insertBulkDownloadHistory')
      .mockResolvedValue({})
      changeImpactDownloadController.templateExportV2.mockResolvedValue({fileBuffer:""})
    await handler(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toEqual('')
  })

  it('should throw invalid param error', async () => {
    req.query = { projectId: 1 }
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('should throw Bad Request error', async () => {
    req.query = {}
    await expect(handler(context, req)).rejects.toThrow(BadRequestError)
  })

  it('Error Scenario- data not found', async () => {
    jest
      .spyOn(changeImpactDownloadController, 'templateExportV2')
      .mockImplementation(() => {
        throw new CustomError('Error while performing update in DB', 404, {
          status: false,
          error: 'Error while performing update in DB',
        })
      })
    await expect(handler(context, req)).rejects.toThrow(DataNotFound)
  })

  it('Error Scenario- forbidden', async () => {
    jest
      .spyOn(changeImpactDownloadController, 'templateExportV2')
      .mockImplementation(() => {
        throw new CustomError('Error while performing update in DB', 403, {
          status: false,
          error: 'Error while performing update in DB',
        })
      })
    await expect(handler(context, req)).rejects.toThrow(ForbiddenError)
  })

  it('Error Scenario- custom error', async () => {
    jest
      .spyOn(changeImpactDownloadController, 'templateExportV2')
      .mockImplementation(() => {
        throw new CustomError('Error while performing update in DB', 422, {
          status: false,
          error: 'Error while performing update in DB',
        })
      })
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('Error Scenario- internal error', async () => {
    jest
      .spyOn(changeImpactDownloadController, 'templateExportV2')
      .mockImplementation(() => {
        throw new CustomError('Error while performing update in DB', 400, {
          status: false,
          error: 'Error while performing update in DB',
        })
      })
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })
})
