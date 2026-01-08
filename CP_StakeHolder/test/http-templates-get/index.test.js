jest.mock("../../controller/StakeholderDownloadController", () => ({
  getStakeholderDownloadData: jest.fn(),
  templateExport: jest.fn(),
  insertBulkDownloadHistory: jest.fn()
}));
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select"
    },
    define: jest.fn(),
  };
});

const { InternalError, DataNotFound, InvalidParamError, BadRequestError } = require("@cp/common");

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}));

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  middleware: jest.fn().mockImplementation((middlewares, handler) => async (context, req) => {
    for (const middleware of middlewares) {
      await middleware(context, req);
    }
    await handler(context, req);
  }),
}));

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest.fn().mockImplementation((schema, options) => async (context, req) => {
    const { error } = schema.validate({
      id: context.req.query.id,
      level: context.req.query.level
    });
    if (error) {
      options.transformErrorMessage(error.details[0].type === "any.required" ? error.details[0].message : [error]);
    }
    if (options && options.extractValidationContentFromRequest) {
      options.extractValidationContentFromRequest(context, req);
    }
  })
}));

const { templateExport , getStakeholderDownloadData, insertBulkDownloadHistory} = require("../../controller/StakeholderDownloadController");
const azureController = require("../../http-templates-get/index");

describe("Test Case for http-templates-get GET Azure Func", () => {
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
      query: { clientId: "035b703d-2e7e-4b69-89cc-545382177666", id: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B', level: 'PROJECT' }
    };
    context.req.query = { clientId: "035b703d-2e7e-4b69-89cc-545382177666", id: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B', level: 'PROJECT' };
    insertBulkDownloadHistory.mockResolvedValue()
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario - PROJECT", async () => {
    getStakeholderDownloadData.mockResolvedValue("Data Found");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("Data Found");

  });

  it("Success Scenario - PROGRAM", async () => {
    context.req.query.level = "PROGRAM"
    req.query.level = "PROGRAM" 
    getStakeholderDownloadData.mockResolvedValue("Data Found");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("Data Found");

  });

  it("Success Scenario - EXCEL", async () => {
    context.req.query.queryType = 'excel'
    templateExport.mockResolvedValue({ fileBuffer: [] });
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
  });

  it("Schema Validation Error scenario - InvalidParamError", async () => {
    context.req.query.level = "ABC"
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("Schema Validation Error scenario - BadRequestError", async () => {
    context.req.query = {level: "PROJECT"}
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Catch Block Error Handling", async () => {
    getStakeholderDownloadData.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Catch Block Error Handling with Status", async () => {
    let error = new Error("Internal Error Occured");
    error.status = 404;
    getStakeholderDownloadData.mockRejectedValue(error);
    expect(azureController(context, req)).rejects.toThrow(DataNotFound);
  });
});
