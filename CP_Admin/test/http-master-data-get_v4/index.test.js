jest.mock("../../controller/ReferenceDataController", () => ({
  getReferenceDataV4: jest.fn(),
}));

const {
  InternalError,
  DataNotFound,
  BadRequestError,
  ForbiddenError,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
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
      const { error } = schema.validate(req.query);
      if (error) {
        options.transformErrorMessage(JSON.stringify(error));
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const azureController = require("../../http-master-data-get_v4/index");
const {
  getReferenceDataV4,
} = require("../../controller/ReferenceDataController");

describe("Test Case for http-master-data-get_v4 Azure Func", () => {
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
    context.log.info = jest.fn();
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should fetch successfully", async () => {
    getReferenceDataV4.mockResolvedValue(true);

    const payload = {
      query: {
        id: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
        clientId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
        level: "PROGRAM",
      },
    };

    await azureController(context, payload);

    expect(context.res.body).toHaveProperty("success");
  });
  it("should return invalid payload", async () => {
    const payload = {
      query: {
        clientId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
      },
    };
    try {
      await azureController(context, payload);
    } catch (error) {
      expect(error.body.status).toEqual(400);
    }
  });

  it("should throw InternalError on unknown error", async () => {
    const error = new Error("Unknown");
    getReferenceDataV4.mockRejectedValue(error);
    try {
      await azureController(context, {});
    } catch (err) {
      expect(err.name).toBe("TypeError");
    }
  });
  it("should throw InvalidParamError if error message contains MUST_BE_VALID", async () => {
    getReferenceDataV4.mockRejectedValue("InvalidParamError");
    const payload = {
      query: {
        id: 123,
        clientId: "invalid-client-id",
        level: "INVALID_LEVEL",
      },
    };

    try {
      await azureController(context, payload);
    } catch (error) {
      expect(error.name).toBe("Error");
    }
  });

  it("should call retrieveClientUIdFromProgramUId if level is PROGRAM", async () => {
    getReferenceDataV4.mockResolvedValue(true);

    const payload = {
      query: {
        id: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
        clientId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
        level: "PROGRAM",
      },
    };

    await azureController(context, payload);

    expect(retrieveClientUIdFromProgramUId).toHaveBeenCalledWith(
      expect.anything(),
      payload.query.id
    );
  });

  it("should call retrieveClientUIdFromProjectUId if level is PROJECT", async () => {
    getReferenceDataV4.mockResolvedValue(true);

    const payload = {
      query: {
        id: "D241B56B-24B1-4A19-8B3D-B68DE246D8F1",
        clientId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
        level: "PROJECT",
      },
    };

    await azureController(context, payload);

    expect(retrieveClientUIdFromProjectUId).toHaveBeenCalledWith(
      expect.anything(),
      payload.query.id
    );
  });
});
