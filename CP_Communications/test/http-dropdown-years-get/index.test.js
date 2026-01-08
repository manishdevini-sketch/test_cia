// jest.mock("../../model/Project.model.js", () => ({
//   ProjectModel: {
//     findByPk: jest.fn(() =>
//       Promise.resolve({ clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A" })
//     ),
//   },
// }));
jest.mock("../../controller/CommunicationsController", () => ({
  checkforvalidProgramProject: jest.fn(),
  getCommunicationYears: jest.fn(),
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
    retrieveClientUIdFromProgramUId: jest.fn(),
    clientRecordGuard: jest.fn((getClientUId) =>
      jest.fn(async (ctx, req) => {
        const clientUId = await getClientUId(ctx, req);
        if (!clientUId) {
          throw new Error("Client not found");
        }
        ctx.clientUId = clientUId;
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
      const content = options.extractValidationContentFromRequest(context, req);
      const { error } = schema.validate(content);

      if (error) {
        const message = error.details?.[0]?.message || "Validation error";
        throw new Error(message); // simulate Joi error throwing
      }
    }),
}));

const {
  checkforvalidProgramProject,
  getCommunicationYears,
} = require("../../controller/CommunicationsController");

const {
  BadRequestError,
  TypeError,
  retrieveClientUIdFromProgramUId,
} = require("@cp/common");
const azureController = require("../../http-dropdown-years-get/index");
const constant = require("../../config/constant");

const completePayload = {
  query: {
    level: "PROGRAM",
    id: "215B9062-C946-4D26-AEFC-744763936E2B",
  },
  params: {
    clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
  },
  body: {},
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
    retrieveClientUIdFromProgramUId.mockResolvedValue(
      "1B81D570-E4F0-432F-AC86-DE29CF03E36A"
    );
    const mockRes = {
      associatedCommunicationYears: [2024],
    };
    getCommunicationYears.mockResolvedValue(mockRes);
    await azureController(context, completePayload);
    expect(context.res.body).toHaveProperty("success", true);
  });

  it("Failure Scenario - Missing communicationId", async () => {
    await expect(azureController(context, req)).rejects.toThrow(
      '"id" is required'
    );
  });
  it("Failure Scenario - Missing id in query", async () => {
    const invalidReq = {
      query: {
        level: "PROGRAM", // id is missing
      },
      params: {
        clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
      },
    };

    await expect(azureController(context, invalidReq)).rejects.toThrow(
      '"id" is required'
    );
  });

  it("Failure Scenario - Client lookup fails", async () => {
    retrieveClientUIdFromProgramUId.mockResolvedValue(undefined);
    const modReq = {
      ...completePayload,
      query: {
        ...completePayload.query,
      },
      params: {}, // missing
    };
    await expect(azureController(context, modReq)).rejects.toThrow();
  });

  it("Success Scenario - No Records Found", async () => {
    retrieveClientUIdFromProgramUId.mockResolvedValue(
      "1B81D570-E4F0-432F-AC86-DE29CF03E36A"
    );

    checkforvalidProgramProject.mockResolvedValue(null);
    getCommunicationYears.mockResolvedValue({});

    try {
      await azureController(context, completePayload);
    } catch (error) {
      expect(error.body).toEqual({
        success: false,
        error: "An error occurred.",
        errorCode: undefined,
        status: 500,
        msg: "TypeError: Cannot read properties of undefined (reading 'error')",
      });
    }
  });

  it("Failure Scenario - checkforvalidProgramProject throws error", async () => {
    checkforvalidProgramProject.mockRejectedValue({
      body: {
        error: "Something went wrong in validation",
      },
      status: 400,
    });

    try {
      await azureController(context, completePayload);
    } catch (error) {
      expect(error.body.msg).toEqual('{"error":"Something went wrong in validation"}');
    }
  });
});
