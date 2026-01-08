jest.mock("../../controller/StakeholderUploadController", () => ({
  bulkUploadData: jest.fn(),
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

const { InternalError,
  CustomError } = require("@cp/common");

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}));


jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        fileName: req.body.fileName,
        clientId: req.body.clientId,
        projectId: req.body.projectId
      });
      if (error) {
        options.transformErrorMessage(error.details[0].type === "string.base" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  bulkUploadData,
} = require("../../controller/StakeholderUploadController");
const azureController = require("../../http-bulk-upload-post/index");
const { BadRequestError, InvalidParamError } = require("@cp/common/src/errors");

describe("Test Case for http-bulk-upload-post Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
      roles: ['EnterpriseAdmin_Editor_Access'],
      userInfoUId: '035b703d-2e7e-4b69-89cc-545382177666',
    };
    req = {
      headers: {
        'content-type': 'text/csv'
      },
      params: {
        clientUId: '035b703d-2e7e-4b69-89cc-545382177666'
      },
      body: {
        fileName: "abc.csv",
        clientId: "035b703d-2e7e-4b69-89cc-545382177666",
        projectId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
      }
    };

  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    bulkUploadData.mockResolvedValue({
      message: `Success`,
      errorFileName: null
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
  });

  it("Schema Error scenario", async () => {
    bulkUploadData.mockResolvedValue({
      message: `Failed`,
      errorFileName: 'errorFileName'
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error scenario", async () => {
    req.body.fileName = "abc"
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error Uknown param", async () => {
    req.body = { ...req.body, a: 1 }
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild Data FileName", async () => {
    req.body.fileName = 1
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild Data ClientID", async () => {
    req.body.clientId = '1'
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Invaild FileType", async () => {
    req.body.fileName = "abc.txt"
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild ContentType", async () => {
    req.headers['content-type'] = 'application/json'
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Data not found Error Handling", async () => {
    bulkUploadData.mockImplementation(() => {
      const error = new Error("File not found")
      error.statusCode = 404
      throw error
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Catch Block Error Handling", async () => {
    bulkUploadData.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
