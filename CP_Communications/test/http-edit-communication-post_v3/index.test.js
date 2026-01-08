jest.mock("../../services/communications.service", () => ({
  updateCommunicationV3: jest.fn(),
}));

const mockSequelize = require("../../config/mockSequelize");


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

jest.mock("@cp/common", () => {
  const actual = jest.requireActual("@cp/common");

  class CustomError extends Error {
    constructor(message, status, meta) {
      super(message);
      this.name = "CustomError";
      this.status = status;
      this.meta = meta;
    }
  }

  class InternalError extends Error {
    constructor(message) {
      super(message);
      this.name = "InternalError";
      this.status = 500;
    }
  }

  return {
    ...actual,
    middleware: jest.fn().mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
    routeGuard: jest.fn().mockImplementation(() => async () => {}),
    writeGuard: jest.fn().mockImplementation(() => async () => {}),
    clientRecordGuard: jest.fn().mockImplementation(() => async () => {}),
    CustomError,
    InternalError
  };
});

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
  invalidateCITableCache: jest.fn(),
}));
jest.mock("../../utils/invalidate-comm-template-download-cache", () => ({
  invalidateCommTemplateDownloadCache: jest.fn(),
}));
jest.mock("../../utils/invalidate-filter-meta-data-cache", () => ({
  invalidateFilterMetadataCache: jest.fn(),
}));

const handler = require("../../http-edit-communication-post_v3/index");
const { updateCommunicationV3 } = require("../../services/communications.service");
const { CustomError, InternalError } = require("@cp/common");

describe("Test Case for UpdateCommunications(http-communication-update-v3)", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      body: {
        title: 'Quarterly Update',
        description: 'This is a detailed quarterly update communication.',
        status: 'Not Started',
        channel: 'Email',
        content: ['Newsletter'],
        owner: ['John Doe'],
        startDate: '2025-01-16T00:00:00.000Z',
        endDate: '2025-02-16T00:00:00.000Z',
        frequency: 'One-Time',
        level04Ids: ['fbc2fc36-9643-4f6e-8c12-27d18f5ccbe0'],
        changeImpactIds: ['62f61d7c-9f6f-405f-a569-4ec589bc1c0f'],
        priority: 'Yes',
        approver: ['Jane Smith'],
        sender: 'Team Comm',
      },
      query: {
        projectId: '27e55c92-5c32-4a31-9259-1187e5b13f9c',
        communicationId: 'aef1a618-e3b1-4976-9ff4-f321ae17df6b'
      },
      params: {
        clientUId: '1582cc33-c5ad-4eeb-93a9-44152ea56d62'
      }
    };

    context = {
      log: {
        error: jest.fn(),
        verbose: jest.fn(),
      },
      done: jest.fn(),
      res: { headers: {}, status: null, body: null },
      userInfoUId: "user-uid"
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should update communication successfully", async () => {
    updateCommunicationV3.mockResolvedValue([
      [{ Output_JSON: JSON.stringify([{ message: "Updated" }]) }]
    ]);

    await handler(context, req);

    expect(context.res.status).toBe(200);
    expect(context.res.body.success).toBe(true);
  });

  it("should handle duplicate communication error (409)", async () => {
    const error = new CustomError("Communication already exists", 409, {});
    updateCommunicationV3.mockImplementation(() => {
      throw error;
    });

    await expect(handler(context, req)).rejects.toThrow(CustomError);
    expect(updateCommunicationV3).toHaveBeenCalled();
  });

  it("should handle stored procedure output error", async () => {
    updateCommunicationV3.mockResolvedValue([
      [{ Error: JSON.stringify([{ message: "Something went wrong", status: 400 }]) }]
    ]);

    await expect(handler(context, req)).rejects.toThrow(CustomError);
  });

  it("should handle non-custom errors as InternalError", async () => {
    updateCommunicationV3.mockImplementation(() => {
      throw new Error("Unexpected failure");
    });
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("should fail validation when required field 'title' is missing", async () => {
    delete req.body.title;
    await expect(handler(context, req)).rejects.toThrow("title is a required field and cannot be empty.");
  });
});
