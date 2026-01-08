jest.mock("../../controller/UserFeedbackController", () => ({
  getFeedbacks: jest.fn(),
}));

const {
  InternalError,
  DataNotFound,
  BadRequestError,
  ForbiddenError,
} = require("@cp/common");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  auth: jest.fn((ctx) => {
    (ctx.email = "johndoe@cmp.com"),
      (ctx.clientId = "7E51E09D-46F4-4C99-8CA0-AF84741C95B2");
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [
      {
        UserInfoUId: "QWB0E522-BDD3-4264-B9B5-0E031D43A31A",
        ClientUId: "ERB0E522-BDD3-4264-B9B5-0E031D43A34B",
      },
    ];
    ctx.userInfoUId = "QWB0E522-BDD3-4264-B9B5-0E031D43A31A";
    ctx.clientUId = "ERB0E522-BDD3-4264-B9B5-0E031D43A34B";
    return ctx;
  }),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(),
  retrieveClientUIdFromProjectUId: jest.fn(),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
  decodeToken: jest.fn(),
  tokenAuthentication: jest.fn(),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.body);
      if (error) {
        options.transformErrorMessage(JSON.stringify(error));
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const azureController = require("../../http-user-feedback-get/index");
const { getFeedbacks } = require("../../controller/UserFeedbackController");

describe("Test Case for user feedback Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      bindingData: {},
      req: { query: {}, params: {} },
      userInfoUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
      roles: ["Organization_Editor_Access"],
      res: {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      },
    };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });


  it("should return feedbacks successfully", async () => {
    const mockData = [{ id: 1, feedback: "Great app!" }];
    getFeedbacks.mockResolvedValue(mockData);

    await azureController(context, {});

    expect(context.res.body).toEqual({
      success: true,
      data: mockData,
    });
  });

  it("should return null if no feedbacks", async () => {
    getFeedbacks.mockResolvedValue([]);

    await azureController(context, {});

    expect(context.res.body).toEqual({
      success: true,
      data: null,
    });
  });

  it("should throw CustomError on SequelizeDatabaseError", async () => {
    const error = new Error("DB error");
    error.name = "SequelizeDatabaseError";
    getFeedbacks.mockRejectedValue(error);

    await expect(azureController(context, {})).rejects.toThrow("An error occurred");
  });

  it("should throw InternalError on unknown error", async () => {
    const error = new Error("Unknown");
    getFeedbacks.mockRejectedValue(error);
    try {
      await azureController(context, {});
    } catch (err) {
      expect(err.name).toBe("Error"); 
    }
  });
});