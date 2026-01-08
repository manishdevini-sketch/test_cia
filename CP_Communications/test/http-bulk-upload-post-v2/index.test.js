jest.mock("../../controller/CommunicationUploadController", () => ({
  bulkUploadDataV2: jest.fn(),
}));

const { InternalError, CustomError } = require("@cp/common");

jest.mock("../../config/database", () => {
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


jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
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
  writeGuard: jest.fn(() => jest.fn()),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(context.req.params);
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

jest.mock('../../model/Project.model', () => {
    const mockSequelize = require('../mock-sequelize');
    const ProjectModel = mockSequelize.define('Project', {
          uid: 'myProjectId',
          programUId: 'myProgramId',
    });
    ProjectModel.findByPk = async (id) => {
      return ProjectModel.findOne({
        where: {
          uid: id
        }
      })
    }
    return {
        ProjectModel
    };
});

const {
  bulkUploadDataV2,
} = require("../../controller/CommunicationUploadController");
const azureController = require("../../http-bulk-upload-post-v2/index");

describe("Test Case for Communication Bulk GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      roles: ['Organization_Editor_Access']
    };
    context.req.params = { clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2" };
    req = { params: {clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2" }, body: { fileName: "abc.csv", clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2", projectId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2" } };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    bulkUploadDataV2.mockResolvedValue({
      "success": true,
      "totalRecordToBeInserted": 2,
      "totalRecordInserted": 2,
      "totalFailedInserted": 0,
      "errorFileName": null
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
  });

  it("SP Failed", async () => {
    const success = false
    const data = {
      totalRecordToBeInserted: 2,
      totalRecordInserted: 0,
      totalFailedInserted: 2,
      errorFileName: null,
    }
    bulkUploadDataV2.mockResolvedValue({ success, ...data });
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toEqual({ success, data })
  });

  it("Schema Error scenario", async () => {
    req.body.fileName = "abc"
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error Uknown param", async () => {
    req.body = { ...req.body, a: 1 }
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild Data", async () => {
    req.body.fileName = 1
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild FileType", async () => {
    req.body.fileName = "abc.txt"
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Data not found Error Handling - 404", async () => {
    bulkUploadDataV2.mockImplementation(() => {
      const error = new Error("File not found")
      error.statusCode = 404
      throw error
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Data not found Error Handling - 422", async () => {
    bulkUploadDataV2.mockImplementation(() => {
      const error = new Error("File not found")
      error.status  = 422
      error.body='unknown data provided'
      throw error
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Data not found Error Handling", async () => {
    bulkUploadDataV2.mockImplementation(() => {
      const error = new Error("File not found")
      error.status = 401
      throw error
    });
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Catch Block Error Handling", async () => {
    bulkUploadDataV2.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
