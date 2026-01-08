const { contentTypeFile } = require('../../http-templates-get-v2/index'); 
const stakeholderDownloadController = require("../../controller/StakeholderDownloadController");
jest.mock("../../controller/StakeholderDownloadController", () => ({
  templateExportV2: jest.fn(),
  insertBulkDownloadHistory: jest.fn()
}));

const { InternalError, DataNotFound, InvalidParamError, BadRequestError} = require("@cp/common");

jest.mock('../../config/database', () => require('../mock-sequelize.js'))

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
const sequelize = require("../mock-sequelize.js")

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
  AzureBlobService: jest.fn(),
}))

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest.fn().mockImplementation((schema, options) => async (context, req) => {
    const { error } = schema.validate({
      projectId: context.req.query.projectId,
      clientId: context.req.query.clientId,
    });
    if (error) {
      options.transformErrorMessage(error.details[0].type === "any.required" ? error.details[0].message : [error]);
    }
    if (options && options.extractValidationContentFromRequest) {
      options.extractValidationContentFromRequest(context, req);
    }
  })
}));

const { templateExportV2, insertBulkDownloadH, templateExportV2istory } = require("../../controller/StakeholderDownloadController");
const azureController = require("../../http-templates-get-v2/index");

describe("Test Case for http-templates-get_v2 GET Azure Func", () => {
  let context
  let req
  beforeEach(() => {
    context = {
      log: { info: jest.fn() }, done: jest.fn(), res: { status: {}, body: {} }, bindingData: {}, req: { params: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
      roles: ['EnterpriseAdmin_Editor_Access']
    };
    req = {
      params: { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" },
      query: { clientId: "035b703d-2e7e-4b69-89cc-545382177666", projectId: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B', level: 'PROJECT' }
    };
    context.req.query = { clientId: "035b703d-2e7e-4b69-89cc-545382177666", projectId: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B', level: 'PROJECT', projectName: 'TestProject' };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should set response headers when buffer is passed and queryType is EXCEL', async () => {
    context = {
      req: {
        query: {
          projectId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF1',
          clientId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF1'
        },
        projectName:'projectName'
      },
      res: {
        body: Buffer.from('504b03040a0000000800000021ec513116c6140200005a0b0000130000005b436f6e74656e745f54797065735d2e786d6ccd...', 'hex'),
        headers: { 'Content-Type': 'application/vnd.ms-excel',
          'Content-Disposition': `attachment; filename=StakeholderGroup_projectName`},
      },
    };

      //
    await contentTypeFile(context);
    expect(context.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
    expect(context.res.headers['Content-Disposition']).toContain('StakeholderGroup_projectName');
  });

  it("Success Scenario - EXCEL", async () => {
    context.req.query.queryType = 'excel'
    jest.spyOn(stakeholderDownloadController, 'templateExportV2').mockResolvedValue({ fileBuffer: [] });
    jest.spyOn(stakeholderDownloadController, 'insertBulkDownloadHistory').mockResolvedValue({});
    const seqMock = jest.fn().mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("projectuid"))
      return [[{ name: 'projectName', ProgramUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF2' }]];
       
      return [[{ name: 'programName' }]];
    });
    sequelize.query =  seqMock
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
  });

  it("Schema Validation Error scenario - InvalidParamError", async () => {
    context.req.query.projectId = "ABC"
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("Schema Validation Error scenario - BadRequestError", async () => {
    context.req.query = {level: "PROJECT"}
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });


  it("Catch Block Error Handling", async () => {
    templateExportV2.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Catch Block Error Handling with Status", async () => {
    let error = new Error("Internal Error Occured");
    error.status = 404;
    templateExportV2.mockRejectedValue(error);
    expect(azureController(context, req)).rejects.toThrow(DataNotFound);
  });
});
