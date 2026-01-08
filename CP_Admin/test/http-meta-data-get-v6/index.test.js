jest.mock("../../controller/FilterMetaDataController", () => ({
  getMasterDataV7: jest.fn(),
}));

jest.mock("../../config/database", () => ({}));
jest.mock("../../redis", () => ({ redis: {} }));

jest.mock("@cp/common", () => {
  const actual = jest.requireActual("@cp/common");
  return {
    ...actual,
    middleware: jest.fn((middlewares, handler) => async (ctx, req) => {
      for (const mw of middlewares) await mw(ctx, req);
      await handler(ctx, req);
    }),
    routeGuard: jest.fn(() => jest.fn()),
    readGuard: jest.fn(() => jest.fn()),
    //clientRecordGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((ctx) => {
      ctx.roles = [{ UserInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A', ClientUId: 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B' }]
      ctx.userInfoUId = 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
      ctx.clientUId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
      return ctx
    }),
    retrieveClientUIdFromProgramUId: jest.fn(() => "client-from-program"),
    retrieveClientUIdFromProjectUId: jest.fn(() => "client-from-project"),
    CustomError: actual.CustomError,
    InternalError: actual.InternalError,
    InvalidParamError: actual.InvalidParamError,
    BadRequestError: require("@cp/common/src/errors").BadRequestError,
  };
});

jest.mock("@senacor/azure-function-middleware", () => ({ 
  requestValidation: jest.fn((schema, opts) => async (ctx, req) => {
    const { error } = schema.validate(req.query);
    if (error) {
      if (error.message.includes("must be a valid GUID")) {
        throw new (require("@cp/common").InvalidParamError)(error.message);
      }
      throw new (require("@cp/common/src/errors").BadRequestError)(
        error.message
      );
    }
    opts.extractValidationContentFromRequest(ctx, req);
  }),
}));

const azureController = require("../../http-meta-data-get-v6/index");
const {
  getMasterDataV7,
} = require("../../controller/FilterMetaDataController");
const { CustomError, InternalError, InvalidParamError ,BadRequestError,retrieveClientUIdFromProgramUId, retrieveClientUIdFromProjectUId } = require("@cp/common");
const Constant = require('../../config/constant');

describe("GET /http-meta-data-get-v6", () => {
  let context;
  let req;

  const baseQuery = {
    id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
    clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
    level: "Program",
    pageType: "ChangeImpact",
  };

  beforeEach(() => {
    context = { res: { body: {} }, roles: [] };
    req = { query: { ...baseQuery } };
    jest.clearAllMocks();
  });

  it("should return data on valid input", async () => {
    req.query.level = "PROJECT";
    req.query.pageType = "changeimpact";
    const mockData = { foo: "bar" };
    getMasterDataV7.mockResolvedValue(mockData);

    await azureController(context, req);

    expect(getMasterDataV7).toHaveBeenCalledWith(
      req.query.id,
      req.query.clientId,
      req.query.level,
      req.query.pageType,
      context
    );
    expect(context.res.body.length).toBeGreaterThan(10); // buffer isn't empty
  });

  it("should throw CustomError when controller throws with .status", async () => {
    req.query.level = "PROGRAM";
    req.query.pageType = "changeimpact";
    const err = new Error("Known failure");
    err.status = 400;

    getMasterDataV7.mockRejectedValue(err);

    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("should throw InternalError for unexpected error", async () => {
    req.query.level = "PROGRAM";
    req.query.pageType = "changeimpact";
    getMasterDataV7.mockRejectedValue(new Error("Unexpected"));

    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("should throw InvalidParamError for invalid id UUID", async () => {
    req.query.id = "not-a-uuid";

    await expect(azureController(context, req)).rejects.toThrow(
      InvalidParamError
    );
  });

  it("should throw InvalidParamError for invalid clientId UUID", async () => {
    req.query.clientId = "123";

    await expect(azureController(context, req)).rejects.toThrow(
      InvalidParamError
    );
  });

  it("should throw BadRequestError when id is missing", async () => {
    delete req.query.id;

    await expect(azureController(context, req)).rejects.toThrow(
      /"id" is required/
    );
  });

  it("should throw BadRequestError for invalid level", async () => {
    req.query.level = "Portfolio";

    await expect(azureController(context, req)).rejects.toThrow(
      /"level" must be one of/
    );
  });

  it("should throw BadRequestError for invalid pageType", async () => {
    req.query.level = "PROJECT";

    req.query.pageType = "RandomSection";

    await expect(azureController(context, req)).rejects.toThrow(
      /"pageType" must be one of/
    );
  });

  it("should return success for valid PROGRAM level input", async () => {
    const mockData = { dataSet: ["programStuff"] };
    getMasterDataV7.mockResolvedValue(mockData);

    req.query = {
      id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      level: "PROGRAM",
      pageType: "changeimpact",
    };

    await azureController(context, req);

    expect(Buffer.isBuffer(context.res.body)).toBe(true);
  });

  it("should return success for valid PROJECT level input", async () => {
    const mockData = { dataSet: ["projectStuff"] };
    getMasterDataV7.mockResolvedValue(mockData);

    req.query = {
      id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      level: "PROJECT",
      pageType: "changeimpact",
    };

    await azureController(context, req);

    expect(Buffer.isBuffer(context.res.body)).toBe(true);
  });

  it("should not throw when clientRecordGuard resolves clientId for PROGRAM", async () => {
    getMasterDataV7.mockResolvedValue({ result: true });

    req.query = {
      id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      level: "PROGRAM",
      pageType: "changeimpact",
    };

    await expect(azureController(context, req)).resolves.not.toThrow();
  });

  it("should return success for PROJECT-level metadata", async () => {
    const mockData = { list: [1, 2, 3] };
    getMasterDataV7.mockResolvedValue(mockData);

    req.query = {
      id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      level: "PROJECT",
      pageType: "changeimpact",
    };

    await azureController(context, req);
    expect(Buffer.isBuffer(context.res.body)).toBe(true);
  });

  it("should throw BadRequestError when level is invalid", async () => {
    req.query = {
      id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      level: "SOMETHING_ELSE",
      pageType: "changeimpact",
    };

    await expect(azureController(context, req)).rejects.toThrow(/level/);
  });

  it("should throw InternalError when controller throws unknown error without status", async () => {
    req.query = {
      id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      level: "PROGRAM",
      pageType: "changeimpact",
    };

    getMasterDataV7.mockRejectedValue(new Error("Unexpected"));

    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("should throw InternalError when controller throws generic error without status", async () => {
    req.query = {
      id: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      level: "PROGRAM",
      pageType: "changeimpact",
    };

    getMasterDataV7.mockRejectedValue(new Error("Unknown failure"));

    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("should throw InvalidParamError for 'must be a valid' message", async () => {
    req.query = {
      id: "invalid-id", // Not a valid UUID
      clientId: "valid-uuid-client-id",
      level: "PROJECT",
      pageType: "changeimpact",
    };
  
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });  
});
