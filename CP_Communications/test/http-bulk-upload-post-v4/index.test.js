jest.mock("../../controller/CommunicationUploadController", () => ({
  bulkUploadDataV4: jest.fn(),
}));

const { InternalError, CustomError } = require("@cp/common");

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
  invalidateCITableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../utils/invalidate-sh-table-cache", () => ({
  invalidateSHTableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));
jest.mock("../../utils/invalidate-filter-meta-data-cache", () => ({
  invalidateFilterMetadataCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../config/database", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select",
    },
    define: jest.fn(),
  };
});

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return "90D4EFAE-4CED-4EA0-84FD-568514A374A2";
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return "90D4EFAE-4CED-4EA0-84FD-568514A374A2";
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
      const { error } = schema.validate(context.req.body);
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

jest.mock("../../model/Project.model", () => {
  const mockSequelize = require("../mock-sequelize");
  const ProjectModel = mockSequelize.define("Project", {
    uid: "myProjectId",
    programUId: "myProgramId",
  });
  ProjectModel.findByPk = async (id) => {
    return ProjectModel.findOne({
      where: {
        uid: id,
      },
    });
  };
  return {
    ProjectModel,
  };
});

const {
  bulkUploadDataV4,
} = require("../../controller/CommunicationUploadController");
const azureController = require("../../http-bulk-upload-post-v4/index");
const { BadRequestError } = require("@cp/common/src/errors");
const { HttpStatusCodes } = require("@cp/common/src/enum");

describe("Test Case for Communication Bulk GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
      },
      done: jest.fn(),
      res: { headers: {}, status: {}, body: {} },
      bindingData: {},
      req: {
        params: {},
        query: {},
        body: {
          fileName: "Communications_addprr_12-Feb-2025_11-03-04.csv",
          clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
          projectId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
          fileProcessingDetailId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
        },
      },
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      roles: ["Organization_Editor_Access"],
    };
    context.req.params = { clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2" };

    req = {
      params: { clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2" },
      body: {
        fileName: "Communications_addprr_12-Feb-2025_11-03-04.csv",
        clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
        projectId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
        fileProcessingDetailId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      },
    };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    req.body = {
      fileName: "Communications_addprr_12-Feb-2025_11-03-04.csv",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      projectId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      fileProcessingDetailId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
    };

    console.log("before....test", req, "file name check");

    bulkUploadDataV4.mockResolvedValue({
      success: true,
      totalRecordToBeInserted: 2,
      totalRecordInserted: 2,
      totalFailedInserted: 0,
      errorFileName: null,
    });
    console.log({ context });
    const ff = await azureController(context, req);
    console.log({ ff });
    console.log(context.res, "context.res chkkkkkkkk");
    console.log({ context });
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
  });

  it("partialSuccess Scenario", async () => {
    req.body = {
      fileName: "Communications_addprr_12-Feb-2025_11-03-04.csv",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      projectId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      fileProcessingDetailId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
    };

    console.log("before....test", req, "file name check");

    bulkUploadDataV4.mockResolvedValue({
      success: false,
      totalRecordToBeInserted: 2,
      totalRecordInserted: 2,
      totalFailedInserted: 0,
      errorFileName: null,
    });
    await azureController(context, req);
    console.log(context.res, "context.res chkkkkkkkk");
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", false);
  });

  it("Data not found Error Handling - 404", async () => {
    bulkUploadDataV4.mockImplementation(() => {
      const error = new Error("File not found");
      error.statusCode = 404;
      throw error;
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Data not found Error Handling - 422", async () => {
    bulkUploadDataV4.mockImplementation(() => {
      const error = new Error("File not found");
      error.status = 422;
      error.body = "unknown data provided";
      throw error;
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Communication does not exist in the project.", async () => {
    const fileProcessingDetailId = req.body.fileProcessingDetailId;
    const clientId = req.body.clientId;
    const projectId = req.body.projectId;

    bulkUploadDataV4.mockImplementation(() => {
      const error = new CustomError(
        "Communication does not exist in the project.",
        HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: {
            error: "Communication does not exist in the project.",
            fileProcessingDetailId,
            clientId,
            projectId,
          },
        }
      );
      throw error;
    });

    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("custom error", async () => {
    const fileProcessingDetailId = req.body.fileProcessingDetailId;
    const clientId = req.body.clientId;
    const projectId = req.body.projectId;

    bulkUploadDataV4.mockImplementation(() => {
      const error = new CustomError(
        "throwing custom error",
        HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: {
            error: "throwing custom error",
            fileProcessingDetailId,
            clientId,
            projectId,
          },
        }
      );
      throw error;
    });

    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("internal error", async () => {
    const fileProcessingDetailId = req.body.fileProcessingDetailId;
    const clientId = req.body.clientId;
    const projectId = req.body.projectId;

    bulkUploadDataV4.mockImplementation(() => {
      const error = new CustomError("throwing custom error", 500, {
        success: false,
        error: {
          error: "throwing internal error",
          fileProcessingDetailId,
          clientId,
          projectId,
        },
      });
      throw error;
    });

    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
