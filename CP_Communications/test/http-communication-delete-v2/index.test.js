const { BadRequestError, InternalError } = require("@cp/common");
const handler = require("../../http-communication-delete-v2");
const {
  deleteCommunicationV2,
} = require("../../services/communications.service");
const {
  InvalidParamError,
  ForbiddenError,
  CustomError,
} = require("@cp/common/src/errors");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

jest.mock("../../services/communications.service", () => ({
  deleteCommunicationV2: jest.fn(),
}));

jest.mock("../../utils/invalidate-comms-table-cache", () => ({
  invalidateCommsTableCache: jest.fn(),
}));
jest.mock("../../utils/invalidate-comm-template-download-cache", () => ({
  invalidateCommTemplateDownloadCache: jest.fn(),
}));

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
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
  auth: jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  }),
  routeGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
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
      const { error } = schema.validate(req.query);
      if (error) {
        options.transformErrorMessage(
          error.details[0].type === "string.base"
            ? error.details[0].message
            : [error]
        );
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  invalidateCommTemplateDownloadCache,
} = require("../../utils/invalidate-comm-template-download-cache");
const {
  invalidateCommsTableCache,
} = require("../../utils/invalidate-comms-table-cache");

describe("http-communication-delete-v2", () => {
  let req;
  let context;

  beforeEach(() => {
    req = {
      query: {
        projectId: "645e4e8a-58ed-4c24-bec5-c6cf5efd755a",
        communicationIds:
          "e7740f00-43ae-4cc7-9112-26a025a007c3,9698f2da-528e-43f6-9f6f-a4e6555bff47",
      },
      body: {
        id: "mock-id",
      },
    };
    context = {
      req,
      res: {
        body: {},
      },
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      roles: ["Organization_Editor_Access"],
    };
    context.req.params = {
      programId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
    };
    req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario", async () => {
    deleteCommunicationV2.mockResolvedValue([]);
    invalidateCommsTableCache.mockResolvedValue();
    invalidateCommTemplateDownloadCache.mockResolvedValue();
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
  });

  it("InvalidParamsError error scenario", async () => {
    req.query.projectId = 3;
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("internal error scenario", async () => {
    deleteCommunicationV2.mockRejectedValue(new Error());
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("should pass validation check with white spaces in ids", async () => {
    req.query.communicationIds =
      " e7740f00-43ae-4cc7-9112-26a025a007c3 , e7740f00-43ae-4cc7-9112-26a025a007c3 ";
    await expect(handler(context, req)).rejects.not.toThrow(BadRequestError);
  });

  it("Bad request ids - joi validation", async () => {
    req.query.communicationIds = "1,2,3,4";
    await expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("custom error", async () => {
    deleteCommunicationV2.mockResolvedValue([
      { Error: '[{"status":403,"message":"Forbidden"}]' },
    ]);
    await expect(handler(context, req)).rejects.toThrow(ForbiddenError);
  });
});
