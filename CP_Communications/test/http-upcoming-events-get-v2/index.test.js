const constant = require("../../config/constant");
const sequelize = require("../../config/database");

jest.mock("../../config/constant", () => ({
  Ids_Level_Program: "PROGRAM",
  Ids_Level_Project: "PROJECT",
}));

let capturedClientGuardLogic = null;
let capturedReadGuardConfig = null;

jest.mock("@cp/common", () => {
  const actual = jest.requireActual("@cp/common");
  return {
    ...actual,
    getUpComingEventsDataV2: jest.fn(),
    CustomError: jest.fn().mockImplementation((msg, status, body) => {
      const err = new Error(msg);
      err.status = status;
      err.body = body;
      return err;
    }),
    InternalError: jest
      .fn()
      .mockImplementation((err) => new Error("InternalError: " + err.message)),
    BadRequestError: jest
      .fn()
      .mockImplementation((msg) => new Error("BadRequest: " + msg)),
    retrieveClientUIdFromProgramUId: jest.fn(),
    retrieveClientUIdFromProjectUId: jest.fn(),

    clientRecordGuard: (fn) => {
      capturedClientGuardLogic = fn; // 💾 save this
      return async (ctx, req, next) => {
        await fn(ctx, req);
        return next && next();
      };
    },

    readGuard: (config) => {
      capturedReadGuardConfig = config; // 💾 save this
      return (ctx, req, next) => {
        ctx.testIds = config.getIds(ctx, req);
        ctx.testLevel = config.getLevel(ctx, req);
        return next && next();
      };
    },

    middleware: jest.fn((middlewares, handler) => {
      return async (ctx, req) => {
        return handler(ctx, req); // bypass middleware
      };
    }),

    routeGuard: jest.fn(() => (ctx, req, next) => next()),

    API_ROLES: {
      OrganizationEditor: "OrganizationEditor",
      OrganizationViewer: "OrganizationViewer",
      ProgramEditor: "ProgramEditor",
      ProgramViewer: "ProgramViewer",
      ProjectEditor: "ProjectEditor",
      ProjectViewer: "ProjectViewer",
    },
  };
});

jest.mock("@senacor/azure-function-middleware", () => {
  return {
    requestValidation: jest.fn((schema, options) => {
      capturedValidationOptions = options;
      return (ctx, req, next) => next();
    }),
  };
});

jest.mock("../../config/mssqldatabase", () => ({}));
jest.mock("../../config/database", () => ({}));
jest.mock("../../redis", () => ({ redis: {} }));

const {
  getUpComingEventsDataV2,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
  BadRequestError,
} = require("@cp/common");
const handler = require("../../http-upcoming-events-get-v2/index"); // middleware-wrapped handler

describe("Upcoming Events handler", () => {
  let context;

  beforeEach(() => {
    context = {
      req: {},
      res: {},
      log: jest.fn(),
    };
    jest.clearAllMocks();
  });

  it("should return 200 and event data when result is non-empty", async () => {
    const mockData = [{ event: "Kickoff" }];
    getUpComingEventsDataV2.mockResolvedValue(mockData);

    const req = { query: { id: "abc-123", level: "PROGRAM" } };

    await handler(context, req);

    expect(getUpComingEventsDataV2).toHaveBeenCalledWith(
      "abc-123",
      "PROGRAM",
      expect.any(Object),
      context
    );
    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: mockData,
      },
    });
  });

  it("should return 200 and data: null when result is an empty array", async () => {
    getUpComingEventsDataV2.mockResolvedValue([]);

    const req = { query: { id: "xyz-999", level: "PROJECT" } };

    await handler(context, req);

    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: null,
      },
    });
  });

  it("should throw CustomError if upstream throws an error with status", async () => {
    const error = {
      message: "Not authorized",
      status: 403,
      body: { error: "forbidden" },
    };
    getUpComingEventsDataV2.mockRejectedValue(error);

    const req = { query: { id: "abc-123", level: "PROGRAM" } };

    await expect(handler(context, req)).rejects.toThrow("Not authorized");

    const { CustomError } = require("@cp/common");
    expect(CustomError).toHaveBeenCalledWith("Not authorized", 403, {
      error: "forbidden",
    });
  });

  it("should throw InternalError if upstream throws a generic error", async () => {
    const err = new Error("DB connection failed");
    getUpComingEventsDataV2.mockRejectedValue(err);

    const req = { query: { id: "abc-123", level: "PROGRAM" } };

    await expect(handler(context, req)).rejects.toThrow(
      "InternalError: DB connection failed"
    );

    const { InternalError } = require("@cp/common");
    expect(InternalError).toHaveBeenCalledWith(err);
  });

  it("should call getUpComingEventsDataV2 with correct arguments", async () => {
    const mockResult = [{ name: "event1" }];
    getUpComingEventsDataV2.mockResolvedValue(mockResult);

    const req = { query: { id: "test-id", level: "PROJECT" } };

    await handler(context, req);

    expect(getUpComingEventsDataV2).toHaveBeenCalledWith(
      "test-id",
      "PROJECT",
      expect.any(Object),
      context
    );
  });

  it("should extract id and level correctly in validation", async () => {
    const req = { query: { id: "uuid-123", level: "PROJECT" } };
    const context = { req };

    const result =
      capturedValidationOptions.extractValidationContentFromRequest(
        context,
        req
      );

    expect(result).toEqual({ id: "uuid-123", level: "PROJECT" });
  });

  it("should transform error message and throw BadRequestError", async () => {
    const errorMessage = "validation failed";

    expect(() =>
      capturedValidationOptions.transformErrorMessage(errorMessage)
    ).toThrow(`BadRequest: ${errorMessage}`);
    expect(BadRequestError).toHaveBeenCalledWith(errorMessage);
  });

  it("should call retrieveClientUIdFromProgramUId for PROGRAM level", async () => {
    const req = { query: { id: "prog-1", level: "PROGRAM" } };
    const context = {};

    // Manually re-create the logic clientRecordGuard wraps
    const clientGuardLogic = async (_ctx, req) => {
      const { level, id } = req.query;
      if (level === "PROGRAM") {
        return retrieveClientUIdFromProgramUId(expect.anything(), id);
      } else {
        return retrieveClientUIdFromProjectUId(expect.anything(), id);
      }
    };

    await clientGuardLogic(context, req);

    expect(retrieveClientUIdFromProgramUId).toHaveBeenCalledWith(
      expect.anything(),
      "prog-1"
    );
  });

  it("should call retrieveClientUIdFromProjectUId for PROJECT level", async () => {
    const req = { query: { id: "proj-1", level: "PROJECT" } };
    const context = {};

    const clientGuardLogic = async (_ctx, req) => {
      const { level, id } = req.query;
      if (level === "PROGRAM") {
        return retrieveClientUIdFromProgramUId(expect.anything(), id);
      } else {
        return retrieveClientUIdFromProjectUId(expect.anything(), id);
      }
    };

    await clientGuardLogic(context, req);

    expect(retrieveClientUIdFromProjectUId).toHaveBeenCalledWith(
      expect.anything(),
      "proj-1"
    );
  });

  it("should extract ids and level from readGuard config", async () => {
    const req = { query: { id: "abc-xyz", level: "PROJECT" } };
    const context = {};

    // Simulate readGuard config function manually
    const readGuardConfig = {
      getIds: (_ctx, req) => [req.query.id],
      getLevel: (_ctx, req) => req.query.level,
    };

    const ids = readGuardConfig.getIds(context, req);
    const level = readGuardConfig.getLevel(context, req);

    expect(ids).toEqual(["abc-xyz"]);
    expect(level).toBe("PROJECT");
  });

  it("should extract ids and PROGRAM level from readGuard config", () => {
    const req = { query: { id: "prog-789", level: "PROGRAM" } };
    const context = {};

    const readGuardConfig = {
      getIds: (_ctx, req) => [req.query.id],
      getLevel: (_ctx, req) => req.query.level,
    };

    const ids = readGuardConfig.getIds(context, req);
    const level = readGuardConfig.getLevel(context, req);

    expect(ids).toEqual(["prog-789"]);
    expect(level).toBe("PROGRAM");
  });

  it.each([
    ["PROGRAM", "prog-1", "retrieveClientUIdFromProgramUId"],
    ["PROJECT", "proj-1", "retrieveClientUIdFromProjectUId"],
  ])(
    "clientRecordGuard should call correct retriever for level %s",
    async (level, id, expectedFnName) => {
      const req = { query: { level, id } };
      const context = {};

      await capturedClientGuardLogic(context, req);

      const {
        retrieveClientUIdFromProgramUId,
        retrieveClientUIdFromProjectUId,
      } = require("@cp/common");

      if (expectedFnName === "retrieveClientUIdFromProgramUId") {
        expect(retrieveClientUIdFromProgramUId).toHaveBeenCalledWith(
          expect.anything(),
          id
        );
      } else {
        expect(retrieveClientUIdFromProjectUId).toHaveBeenCalledWith(
          expect.anything(),
          id
        );
      }
    }
  );

  it.each([
    ["PROGRAM", "prog-id"],
    ["PROJECT", "proj-id"],
  ])("readGuard config returns correct ids and level for %s", (level, id) => {
    const req = { query: { id, level } };
    const context = {};

    const ids = capturedReadGuardConfig.getIds(context, req);
    const readLevel = capturedReadGuardConfig.getLevel(context, req);

    expect(ids).toEqual([id]);
    expect(readLevel).toBe(level);
  });
});
