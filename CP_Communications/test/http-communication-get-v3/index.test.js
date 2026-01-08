jest.mock("../../controller/CommunicationDetailsController", () => ({
  getCommunicationDetailsV4: jest.fn(),
}));

const {
  InternalError,
  BadRequestError,
  DataNotFound,
  InvalidParamError,
} = require("@cp/common");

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
    return "1B81D570-E4F0-432F-AC86-DE29CF03E36A";
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return "1B81D570-E4F0-432F-AC86-DE29CF03E36A";
  }),
}));
jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  readGuard: jest.fn((props) => {
    // Fix the structure by passing the correct `req` object
    props.getIds({}, { body: { id: "", level: "" } });
    props.getLevel({}, { body: { id: "", level: "" } });
    return jest.fn();
  }),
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
  getCommunicationDetailsV4,
} = require("../../controller/CommunicationDetailsController");
const azureController = require("../../http-communication-get-v3/index");
const { level } = require("../../config/constant");

describe("Test Case for ReadCommunications(http-communication-v3) Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      body: {
        id: "F6E10F61-1739-4820-9C32-77BFC0983897",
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
    context.req.params = {
      programId: "F6E10F61-1739-4820-9C32-77BFC0983897",
      clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
    };
    req.params = { clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A" };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    getCommunicationDetailsV4.mockResolvedValue("No records available!!");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("No records available!!");
  });

  it("should throw invalid id", async () => {
    req = {
      body: {
        id: "F6E10F61-1739-4820-9C32",
      },
    };

    const mockError = {
      status: 422,
      body: { msg: 'ValidationError: "id" must be a valid GUID' },
    };
    getCommunicationDetailsV4.mockRejectedValue(mockError);
    await expect(azureController(context, req)).rejects.toThrow(
      mockError.body.msg
    );
  });
});
