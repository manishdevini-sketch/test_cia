jest.mock("../../model/Project.model.js", () => ({
  ProjectModel: {
    findByPk: jest.fn(() =>
      Promise.resolve({ clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A" })
    ),
  },
}));
jest.mock("../../services/communications.service", () => ({
  updateCommunicationV2: jest.fn(),
}));
jest.mock("../../utils/invalidate-comm-template-download-cache", () => ({
  invalidateCommTemplateDownloadCache: jest.fn(),
}));
jest.mock("../../utils/utlis", () => ({
  hasValidDate: jest.fn(),
}));
jest.mock("../../utils/invalidate-sh-table-cache", () => ({
  invalidateSHTableCache: jest.fn(),
}));
jest.mock("../../utils/invalidate-comms-table-cache", () => ({
  invalidateCommsTableCache: jest.fn(),
}));

jest.mock("../../redis", () => ({
  redis: {
    isReady: jest.fn(() => true),
    keys: jest.fn((pattern) => Promise.resolve([])), // <- mock returns empty array
    del: jest.fn(() => Promise.resolve()), // if needed
  },
}));

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: { RAW: "raw", SELECT: "select" },
    define: jest.fn(),
  };
});

jest.mock("@cp/common", () => {
  const original = jest.requireActual("@cp/common");
  return {
    ...original,
    readGuard: jest.fn(({ getIds, getLevel }) => {
      return jest.fn((ctx, req) => {
        // Simulate calling getIds and getLevel during middleware execution
        const ids = getIds(ctx, req);
        const level = getLevel(ctx, req);
        // You can log or assert here if needed
        ctx.log?.("readGuard mock called with:", { ids, level });
        return Promise.resolve(); // simulate successful middleware
      });
    }),
    retrieveClientUIdFromProjectUId: jest.fn(() => {
      return "1B81D570-E4F0-432F-AC86-DE29CF03E36A";
    }),
    clientRecordGuard: jest.fn(() =>
      jest.fn((ctx, req) => {
        if (!req.query) req.query = {};
        ctx.clientUId = "1B81D570-E4F0-432F-AC86-DE29CF03E36A";
        return Promise.resolve();
      })
    ),
    middleware: jest
      .fn()
      .mockImplementation((middlewares, handler) => async (context, req) => {
        for (const middleware of middlewares) {
          await middleware(context, req);
        }
        await handler(context, req);
      }),
  };
});

jest.mock("../../utils/async-await-handler", () => ({
  asyncAwaitHandler: jest.fn(),
}));

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
  invalidateCITableCache: jest.fn(),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const content = options.extractValidationContentFromRequest(context, req);
      delete content.modifiedBy;

      const { error } = schema.validate(content);

      if (error) {
        const message = error.details?.[0]?.message || "Validation error";
        throw new Error(message);
      }
    }),
}));

const completePayload = {
  query: {
    projectId: "1EB2AA24-B4F5-4888-A14F-016E52B9B215",
    communicationId: "1103F7B2-571F-4803-8E57-3910FC8DC327",
  },
  params: {
    clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
  },
  body: {
    title: "CommTestT1",
    description: "Test1",
    owner: null,
    approver: null,
    contentSources: null,
    status: "Not Started",
    channel: "Email",
    content: ["Presentation"],
    engagementLevel: null,
    sender: "Test",
    startDate: "2024-07-15T18:30:00.000Z",
    endDate: null,
    level04Ids: ["629D0EB6-4E15-4059-8370-009161A3A19A"],
    priority: "Yes",
    internalOrExternal: null,
    legalContact: "",
    shgallkeys: [
      {
        shg: "629D0EB6-4E15-4059-8370-009161A3A19A",
        location: [
          "629D0EB6-4E15-4059-8370-009161A3A19A|D1A9C591-F9DE-44AA-A96F-73A4F1187A29|8FC59655-5A38-45B5-8D3C-5A47E3EFD9C0",
        ],
      },
    ],
  },
};
const { asyncAwaitHandler } = require("../../utils/async-await-handler");

const { ProjectModel } = require("../../model/Project.model.js");
const {
  updateCommunicationV2,
} = require("../../services/communications.service");
const {
  invalidateCommTemplateDownloadCache,
} = require("../../utils/invalidate-comm-template-download-cache");
const { hasValidDate } = require("../../utils/utlis");
const {
  invalidateSHTableCache,
} = require("../../utils/invalidate-sh-table-cache");
const {
  invalidateCommsTableCache,
} = require("../../utils/invalidate-comms-table-cache");

const { BadRequestError, TypeError } = require("@cp/common");
const azureController = require("../../http-update-post-v1/index");
const { level } = require("../../config/constant");
const { communicationSchema } = require("../../http-update-post-v1/index");
const Joi = require("joi");
const { middleware } = require("@cp/common");
const { fileUpload } = require("../../controller/FileDownloadController");
const { requestValidation } = require("@senacor/azure-function-middleware");
const { redis } = require("../../redis");
const sequelize = require("../../config/database");
const handler = require("../../http-file-upload-post/index");
const mockFileUpload = require("../controller/FileDownloadController").fileUpload;
const mockFileUpload = require("../controller/FileDownloadController").fileUpload;
const mockFileUpload = require("../controller/FileDownloadController").fileUpload;
const mockRouteGuard = require("@cp/common").routeGuard;
const mockClientRecordGuard = require("@cp/common").clientRecordGuard;
const mockRequestValidation = require("@senacor/azure-function-middleware").requestValidation;

describe("Test Case for update-post Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      query: {
        projectId: "F6E10F61-1739-4820-9C32-77BFC0983897",
      },
    };
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
      userInfoUId: "C091418E-0B8E-42F0-91C4-16950EEAD413",
      roles: ["EnterpriseAdmin_Editor_Access"],
    };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  afterAll(() => {
    jest.resetModules();
  });

  it("Success Scenario query", async () => {
    asyncAwaitHandler.mockResolvedValueOnce({
      response: [[{ Error: null }]],
      error: null,
    });

    req = completePayload;
    await azureController(context, req);

    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
  });

  it("Failure Scenario - Missing communicationId", async () => {
    context.email = "user@example.com";
    await expect(azureController(context, req)).rejects.toThrow(
      "communicationId is a required field and cannot be empty."
    );
  });
  it("Failure Scenario - Missing title", async () => {
    req = {
      ...completePayload,
      body: {
        ...completePayload.body,
        title: "",
      },
    };
    await expect(azureController(context, req)).rejects.toThrow(
      "title cannot be empty"
    );
  });
  it("Failure Scenario - invalid engagementLevel", async () => {
    req = {
      ...completePayload,
      body: {
        ...completePayload.body,
        engagementLevel: "text",
      },
    };

    await expect(azureController(context, req)).rejects.toThrow(
      "engagementLevel must be a number"
    );
  });
  it("Failure Scenario - invalid date", async () => {
    require("../../utils/utlis").hasValidDate.mockReturnValueOnce(false); // force failure
    req = {
      ...completePayload,
      body: {
        ...completePayload.body,
        startDate: "date",
      },
    };

    await expect(azureController(context, req)).rejects.toThrow(
      "Start Date must be a valid date"
    );
  });

  it("Failure Scenario - invalid date comparison", async () => {
    req = {
      ...completePayload,
      body: {
        ...completePayload.body,
        startDate: "01/02/2025",
        endDate: "01/01/2025",
      },
    };

    await expect(azureController(context, req)).rejects.toThrow(
      "End Date must be greater than or equal to start date"
    );
  });
  it("Failure Scenario - invalid level04Ids", async () => {
    req = {
      ...completePayload,
      body: {
        ...completePayload.body,
        level04Ids: null,
      },
    };
    await expect(azureController(context, req)).rejects.toThrow(
      "level04Ids cannot be null"
    );
  });

  it("Failure Scenario - updateCommunicationV2 throws CustomError from service", async () => {
    asyncAwaitHandler.mockResolvedValueOnce({
      response: null,
      error: { message: "Some error", status: 422 },
    });

    await expect(azureController(context, completePayload)).rejects.toThrow(
      "Some error"
    );
  });

  it("Failure Scenario - service returns Error in response object", async () => {
    const errMsg = JSON.stringify([
      { message: "Duplicate Title", status: 409 },
    ]);

    asyncAwaitHandler.mockResolvedValueOnce({
      response: [[{ Error: errMsg }]],
      error: null,
    });

    await expect(azureController(context, completePayload)).rejects.toThrow(
      "Duplicate Title"
    );
  });

  it("Failure Scenario - throws InternalError if error lacks status", async () => {
    updateCommunicationV2.mockImplementation(() => {
      throw new Error("Unhandled exception");
    });

    await expect(azureController(context, completePayload)).rejects.toThrow(
      "Unhandled exception"
    );
  });
});
describe("communicationSchema Validation Tests", () => {

  const validateSchema = (data) => {
    return Joi.object(communicationSchema).validate(data, { abortEarly: false });
  };

  it("should pass validation for a valid payload", () => {
    const validPayload = {
      projectId: "1EB2AA24-B4F5-4888-A14F-016E52B9B215",
      communicationId: "1103F7B2-571F-4803-8E57-3910FC8DC327",
      title: "Valid Title",
      description: "Valid Description",
      status: "Not Started",
      channel: "Email",
      content: ["Presentation"],
      startDate: "2024-07-15T18:30:00.000Z",
      level04Ids: ["629D0EB6-4E15-4059-8370-009161A3A19A"],
      priority: "Yes",
      sender: "Valid Sender",
      shgallkeys: [
        {
          shg: "629D0EB6-4E15-4059-8370-009161A3A19A",
          location: [
            "629D0EB6-4E15-4059-8370-009161A3A19A|D1A9C591-F9DE-44AA-A96F-73A4F1187A29|8FC59655-5A38-45B5-8D3C-5A47E3EFD9C0",
          ],
        },
      ],
    };

    const { error } = validateSchema(validPayload);
    expect(error).toBeUndefined();
  });

  it("should fail validation for missing required fields", () => {
    const invalidPayload = {
      description: "Missing required fields",
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: expect.stringContaining("projectId") }),
        expect.objectContaining({ message: expect.stringContaining("communicationId") }),
        expect.objectContaining({ message: expect.stringContaining("title") }),
        expect.objectContaining({ message: expect.stringContaining("status") }),
        expect.objectContaining({ message: expect.stringContaining("channel") }),
        expect.objectContaining({ message: expect.stringContaining("content") }),
        expect.objectContaining({ message: expect.stringContaining("startDate") }),
        expect.objectContaining({ message: expect.stringContaining("level04Ids") }),
        expect.objectContaining({ message: expect.stringContaining("priority") }),
        expect.objectContaining({ message: expect.stringContaining("sender") }),
        expect.objectContaining({ message: expect.stringContaining("shgallkeys") }),
      ])
    );
  });

  it("should fail validation for invalid GUID in projectId", () => {
    const invalidPayload = {
      ...completePayload.query,
      projectId: "invalid-guid",
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: expect.stringContaining("projectId must be a valid GUID") }),
      ])
    );
  });

  it("should fail validation for invalid startDate format", () => {
    const invalidPayload = {
      ...completePayload.body,
      startDate: "invalid-date",
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: expect.stringContaining("Start Date must be a valid date") }),
      ])
    );
  });

  it("should fail validation for endDate earlier than startDate", () => {
    const invalidPayload = {
      ...completePayload.body,
      startDate: "2024-07-15T18:30:00.000Z",
      endDate: "2024-07-14T18:30:00.000Z",
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: expect.stringContaining("End Date must be greater than or equal to start date") }),
      ])
    );
  });

  it("should fail validation for invalid engagementLevel", () => {
    const invalidPayload = {
      ...completePayload.body,
      engagementLevel: 150,
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: expect.stringContaining("engagementLevel must be less than or equal to 100") }),
      ])
    );
  });

  it("should fail validation for invalid shgallkeys structure", () => {
    const invalidPayload = {
      ...completePayload.body,
      shgallkeys: [
        {
          shg: "invalid-guid",
          location: [],
        },
      ],
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: expect.stringContaining("shg must be a valid GUID") }),
        expect.objectContaining({ message: expect.stringContaining("location must contain at least 1 items") }),
      ])
    );
  });
});
describe("communicationSchema Validation Tests - Additional Scenarios", () => {
  const validateSchema = (data) => {
    return Joi.object(communicationSchema).validate(data, { abortEarly: false });
  };

  it("should fail validation for invalid owner structure", () => {
    const invalidPayload = {
      ...completePayload.body,
      owner: "InvalidOwner|AnotherInvalidOwner|".repeat(21), // Exceeds 20 owners
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("A maximum of 20 owners are allowed."),
        }),
      ])
    );
  });

  it("should fail validation for invalid approver structure", () => {
    const invalidPayload = {
      ...completePayload.body,
      approver: "InvalidApprover|AnotherInvalidApprover|".repeat(21), // Exceeds 20 approvers
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("A maximum of 20 approvers are allowed."),
        }),
      ])
    );
  });

  it("should fail validation for invalid engagementLevel exceeding max value", () => {
    const invalidPayload = {
      ...completePayload.body,
      engagementLevel: 101, // Exceeds max value of 100
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("engagementLevel is 100"),
        }),
      ])
    );
  });

  it("should fail validation for invalid engagementLevel below min value", () => {
    const invalidPayload = {
      ...completePayload.body,
      engagementLevel: -1, // Below min value of 0
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("engagementLevel is 0"),
        }),
      ])
    );
  });

  it("should fail validation for invalid contentSources structure", () => {
    const invalidPayload = {
      ...completePayload.body,
      contentSources: "InvalidContentSource".repeat(201), // Exceeds max length of 2000
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("contentSources must be less than or equal to 2000 characters"),
        }),
      ])
    );
  });

  it("should fail validation for invalid shgallkeys structure", () => {
    const invalidPayload = {
      ...completePayload.body,
      shgallkeys: [
        {
          shg: "invalid-guid", // Invalid GUID
          location: [], // Empty location array
        },
      ],
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("shg must be a valid GUID"),
        }),
        expect.objectContaining({
          message: expect.stringContaining("location must contain at least 1 items"),
        }),
      ])
    );
  });

  it("should fail validation for invalid legalContact value", () => {
    const invalidPayload = {
      ...completePayload.body,
      legalContact: "InvalidValue", // Not 'Yes' or 'No'
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("legalContact must be one of [Yes, No]"),
        }),
      ])
    );
  });

  it("should fail validation for invalid workstreamIds structure", () => {
    const invalidPayload = {
      ...completePayload.body,
      workstreamIds: ["invalid-guid"], // Invalid GUID
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("workstreamIds must be a valid GUID"),
        }),
      ])
    );
  });

  it("should fail validation for invalid languageIds structure", () => {
    const invalidPayload = {
      ...completePayload.body,
      languageIds: ["invalid-guid"], // Invalid GUID
    };

    const { error } = validateSchema(invalidPayload);
    expect(error).toBeDefined();
    expect(error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          message: expect.stringContaining("languageIds must be a valid GUID"),
        }),
      ])
    );
  });
});
jest.mock("../../controller/FileDownloadController", () => ({
  fileUpload: jest.fn(),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest.fn(),
}));

jest.mock("../../redis", () => ({
  redis: {
    isReady: jest.fn(() => true),
  },
}));

jest.mock("../../config/database", () => ({
  query: jest.fn(),
}));

describe("http-file-upload-post Middleware Tests", () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      log: jest.fn(),
      res: {},
      userInfoUId: "C091418E-0B8E-42F0-91C4-16950EEAD413",
    };

    req = {
      body: {
        clientId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
        projectId: "1EB2AA24-B4F5-4888-A14F-016E52B9B215",
      },
    };

    jest.clearAllMocks();
  });

  it("should successfully upload a file", async () => {
    const mockFileResponse = { fileName: "test-file.txt", fileSize: 1024 };
    fileUpload.mockResolvedValueOnce(mockFileResponse);

    await handler(context, req);

    expect(fileUpload).toHaveBeenCalledWith(req.body, context.userInfoUId);
    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: mockFileResponse,
      },
    });
  });

  it("should throw a CustomError for known errors", async () => {
    const error = { message: "Validation error", status: 400 };
    fileUpload.mockRejectedValueOnce(error);

    await expect(handler(context, req)).rejects.toThrow("Validation error");

    expect(fileUpload).toHaveBeenCalledWith(req.body, context.userInfoUId);
  });

  it("should throw an InternalError for unknown errors", async () => {
    const error = new Error("Unknown error");
    fileUpload.mockRejectedValueOnce(error);

    await expect(handler(context, req)).rejects.toThrow("Unknown error");

    expect(fileUpload).toHaveBeenCalledWith(req.body, context.userInfoUId);
  });

  it("should validate the request body using requestValidation middleware", async () => {
    const mockValidationMiddleware = jest.fn();
    requestValidation.mockReturnValueOnce(mockValidationMiddleware);

    await handler(context, req);

    expect(requestValidation).toHaveBeenCalledWith(expect.any(Object), {
      extractValidationContentFromRequest: expect.any(Function),
      transformErrorMessage: expect.any(Function),
    });
  });

  it("should handle redis and sequelize dependencies", async () => {
    expect(redis.isReady).toBeDefined();
    expect(sequelize.query).toBeDefined();
  });
});
describe("http-file-upload-post Middleware Tests", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      body: {
        clientId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
        projectId: "1EB2AA24-B4F5-4888-A14F-016E52B9B215",
        fileData: "Sample file data",
      },
    };
    context = {
      log: jest.fn(),
      res: {},
      userInfoUId: "C091418E-0B8E-42F0-91C4-16950EEAD413",
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario - File upload", async () => {
    mockFileUpload.mockResolvedValueOnce({ fileId: "12345", fileName: "testFile.txt" });

    await handler(context, req);

    expect(mockFileUpload).toHaveBeenCalledWith(req.body, context.userInfoUId);
    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: { fileId: "12345", fileName: "testFile.txt" },
      },
    });
  });

  it("Failure Scenario - Validation error", async () => {
    req.body = {}; // Missing required fields

    await expect(handler(context, req)).rejects.toThrow("Validation error");
  });

  it("Failure Scenario - CustomError from fileUpload", async () => {
    mockFileUpload.mockRejectedValueOnce({
      message: "File size exceeds limit",
      status: 422,
    });

    await expect(handler(context, req)).rejects.toThrow("File size exceeds limit");
  });

  it("Failure Scenario - InternalError for unexpected error", async () => {
    mockFileUpload.mockImplementation(() => {
      throw new Error("Unexpected error");
    });

    await expect(handler(context, req)).rejects.toThrow("Unexpected error");
  });

  it("Middleware - routeGuard validation", async () => {

    await handler(context, req);

    expect(mockRouteGuard).toHaveBeenCalledWith([
      "EnterpriseAdminEditor",
      "OrganizationEditor",
      "ProgramEditor",
      "ProjectEditor",
    ]);
  });

  it("Middleware - clientRecordGuard validation for clientId", async () => {

    await handler(context, req);

    expect(mockClientRecordGuard).toHaveBeenCalledWith(expect.any(Function));
    expect(mockClientRecordGuard).toHaveBeenCalledWith(expect.any(Function));
  });

  it("Middleware - requestValidation transformation", async () => {

    await handler(context, req);

    expect(mockRequestValidation).toHaveBeenCalledWith(expect.any(Object), expect.any(Object));
  });
});
jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  middleware: jest.fn((middlewares, handler) => async (context, req) => {
    for (const middleware of middlewares) {
      await middleware(context, req);
    }
    await handler(context, req);
  }),
  retrieveClientUIdFromProjectUId: jest.fn(),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest.fn(() => jest.fn((context, req) => Promise.resolve())),
}));

jest.mock("../../redis", () => ({
  redis: {
    isReady: jest.fn(() => true),
    keys: jest.fn(() => Promise.resolve([])),
    del: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock("../../config/database", () => ({
  query: jest.fn(),
}));


describe("http-file-upload-post Middleware Tests", () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      res: {},
      userInfoUId: "C091418E-0B8E-42F0-91C4-16950EEAD413",
    };
    req = {
      body: {
        clientId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
        projectId: "1EB2AA24-B4F5-