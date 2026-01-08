jest.mock("../../model/Project.model.js", () => ({
  ProjectModel: {
    findByPk: jest.fn(() =>
      Promise.resolve({ clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A" })
    ),
  },
}));
jest.mock("../../services/communications.service", () => ({
  updateCommunicationV3: jest.fn(),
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
        const ids = getIds(ctx, req);
        const level = getLevel(ctx, req);

        ctx.log?.("readGuard mock called with:", { ids, level });
        return Promise.resolve();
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

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const content = {
        ...options.extractValidationContentFromRequest(context, req),
      };

      delete content.modifiedBy;

      const { error } = schema.validate(content);

      if (error) {
        const message = error.details?.[0]?.message || "Validation error";
        throw new Error(message);
      }
    }),
}));

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
  invalidateCITableCache: jest.fn(),
}));

const { ProjectModel } = require("../../model/Project.model.js");
const {
  updateCommunicationV3,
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
const azureController = require("../../http-update-patch_v3/index");
const constant = require("../../config/constant");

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
    owner: ["A"],
    approver: ["A"],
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
    legalContact: "Yes",
  },
};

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
    updateCommunicationV3.mockResolvedValue([
      [
        {
          Error: null,
          Output_JSON: JSON.stringify([{ success: true }]),
        },
      ],
    ]);
    await azureController(context, completePayload);
    expect(context.res.status).toBe(200);
    expect(context.res.body).toEqual({ success: true });
    expect(updateCommunicationV3).toHaveBeenCalledTimes(1);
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

  it("Failure Scenario - updateCommunicationV3 throws CustomError from service", async () => {
    updateCommunicationV3.mockResolvedValue([
      [
        {
          Error: JSON.stringify([{ message: "Some error", status: 422 }]),
        },
      ],
    ]);

    await expect(azureController(context, completePayload)).rejects.toThrow(
      "Some error"
    );
  });

  it("Failure Scenario - Error object exists in response", async () => {
    updateCommunicationV3.mockResolvedValue([
      [
        {
          Error: JSON.stringify([{ message: "Duplicate Title", status: 409 }]),
        },
      ],
    ]);

    await expect(azureController(context, completePayload)).rejects.toThrow(
      "Duplicate Title"
    );
  });

  it("Failure Scenario - generic error without status", async () => {
    updateCommunicationV3.mockImplementation(() => {
      throw new Error("Unhandled exception");
    });

    await expect(azureController(context, completePayload)).rejects.toThrow(
      "Unhandled exception"
    );
  });

  it("Should invalidate caches after successful update", async () => {
    updateCommunicationV3.mockResolvedValue([
      [
        {
          Error: null,
          Output_JSON: JSON.stringify([{ success: true }]),
        },
      ],
    ]);

    await azureController(context, completePayload);
    expect(
      require("../../utils/invalidate-ci-table-cache").invalidateCITableCache
    ).toHaveBeenCalled();
    expect(
      require("../../utils/invalidate-comm-template-download-cache")
        .invalidateCommTemplateDownloadCache
    ).toHaveBeenCalled();
  });

  it("Should pad seconds to startDate and endDate if missing", async () => {
    const req = {
      ...completePayload,
      body: {
        ...completePayload.body,
        startDate: "2025-04-01T10:00",
        endDate: "2025-04-01T12:00",
      },
    };

    updateCommunicationV3.mockResolvedValue([
      [
        {
          Error: null,
          Output_JSON: JSON.stringify([{ success: true }]),
        },
      ],
    ]);

    await azureController(context, req);
    expect(updateCommunicationV3).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      expect.objectContaining({
        startDate: "2025-04-01T10:00:00",
        endDate: "2025-04-01T12:00:00",
      }),
      expect.any(Object)
    );
  });
});
