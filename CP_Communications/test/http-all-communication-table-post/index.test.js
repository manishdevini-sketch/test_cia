jest.mock("../../controller/ReadCommunicationsController", () => ({
  getReadCommunicationsV5: jest.fn(),
}));

const { InternalError, BadRequestError, DataNotFound } = require("@cp/common");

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
      const { error } = schema.validate({
        id: req.body.id,
        level: req.body.level,
      });
      if (error) {
        options.transformErrorMessage(
          error.details[0].type === "any.only"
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
  getReadCommunicationsV5,
} = require("../../controller/ReadCommunicationsController");
const azureController = require("../../http-all-communication-table-post/index");
const { InvalidParamError } = require("@cp/common/src/errors");

describe("Test Case for ReadCommunications(http-all-communication-table-post) Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      body: {
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level: "PROGRAM",
      },
    };
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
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

  it("Success Scenario Null Body", async () => {
    getReadCommunicationsV5.mockResolvedValue("No records available!!");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("No records available!!");
  });

  it("Schema Error scenario1", async () => {
    req.body.id = 1;
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });
  it("Schema Error - Invalid level", async () => {
    req.body.level = "INVALID_LEVEL";
    await expect(azureController(context, req)).rejects.toThrow(
      InvalidParamError
    );
  });

  it("Schema Error - Missing id", async () => {
    delete req.body.id;
    await expect(azureController(context, req)).rejects.toThrow(
      BadRequestError
    );
  });

  it("Schema Error - Invalid id format", async () => {
    req.body.id = "123";
    await expect(azureController(context, req)).rejects.toThrow(
      BadRequestError
    );
  });

  it("Throws 404 from getReadCommunicationsV5", async () => {
    getReadCommunicationsV5.mockRejectedValue({ status: 404 });

    await expect(azureController(context, req)).rejects.toThrow(DataNotFound);
  });
});
