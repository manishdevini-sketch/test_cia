jest.mock("../../controller/ReadCommunicationsController", () => ({
  getReadCommunicationsV5: jest.fn(),
}));

jest.mock("../../controller/UserTablePreferencesController", () => ({
  getUserTablePreferences: jest.fn(),
}));
const { InternalError, BadRequestError, DataNotFound, InvalidParamError } = require("@cp/common");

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


jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '1B81D570-E4F0-432F-AC86-DE29CF03E36A'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '1B81D570-E4F0-432F-AC86-DE29CF03E36A'
  }),
}));
jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  readGuard: jest.fn((props) => {
    // Fix the structure by passing the correct `req` object
    props.getIds({}, { body: { id: '', level: '' } });
    props.getLevel({}, { body: { id: '', level: '' } });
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
        level: req.body.level,
      });
      if (error) {
        options.transformErrorMessage(error.details[0].type === "any.only" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));


const {
  getReadCommunicationsV5,
} = require("../../controller/ReadCommunicationsController");
const azureController = require("../../http-all-communication-table-post-v2/index");
const { getUserTablePreferences } = require("../../controller/UserTablePreferencesController");
const { level } = require("../../config/constant");

describe("Test Case for ReadCommunications(http-all-communication-table-post-v2) Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      body: {
        id: "F6E10F61-1739-4820-9C32-77BFC0983897",
        level: "PROGRAM",
      },
    };
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '1B81D570-E4F0-432F-AC86-DE29CF03E36A',
      userInfoUId: 'C091418E-0B8E-42F0-91C4-16950EEAD413',
      roles: ['EnterpriseAdmin_Editor_Access']
    };
    context.req.params = {
      programId: "F6E10F61-1739-4820-9C32-77BFC0983897",
      clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A"
    };
    req.params = { clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A" };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    getReadCommunicationsV5.mockResolvedValue("No records available!!");
    getUserTablePreferences.mockResolvedValue({
      "activeColumns": [
        "Age1",
        "name1"
      ],
      "sortBy": "Age",
      "sortDir": "desc"
    })
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("No records available!!");
  });

  it("Success Scenario - PROGRAM Level", async () => {
    req = {
      ...req,
      body: {
        id: "F6E10F61-1739-4820-9C32-77BFC0983897",
        level: "PROGRAM"
      },
    };
    getReadCommunicationsV5.mockResolvedValue("No records available!!");
    getUserTablePreferences.mockResolvedValue({
      "activeColumns": [
        "Age1",
        "name1"
      ],
      "sortBy": "Age",
      "sortDir": "desc"
    })
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("No records available!!");
  });

  it("Success Scenario - PROJECT Level", async () => {
    req = {
      ...req,
      body: {
        id: "F42E82BA-99B9-4207-80FA-0BF39F1062C9",
        level: "PROJECT",
      },
    };
    getReadCommunicationsV5.mockResolvedValue("No records available!!");
    getUserTablePreferences.mockResolvedValue({
      "activeColumns": [
        "Age1",
        "name1"
      ],
      "sortBy": "Age",
      "sortDir": "desc"
    })
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("No records available!!");
  });

  it('should throw DataNotFound error when status is 404', async () => {
    const mockError = { status: 404, message: 'Not Found' };
    getReadCommunicationsV5.mockRejectedValue(mockError);
    getUserTablePreferences.mockResolvedValue({})
    await expect(azureController(context, req)).rejects.toThrowError(new DataNotFound('Id does not exist in DB', 404));
  });

  it('should throw InternalError when other errors occur', async () => {
    const mockError = new Error('Something went wrong');
    getReadCommunicationsV5.mockRejectedValue(mockError);
    await expect(azureController(context, req)).rejects.toThrowError(new InternalError(mockError.message));
  });

  it('should throw InvalidParamError if the level is invalid', async () => {
    req = {
      body: {
        id: 'F6E10F61-1739-4820-9C32-77BFC0983897',
        level: 'INVALID_LEVEL',
      },
    };
    const validationErrorMessage = "\"level\" must be one of [PROGRAM, PROJECT]";
    await expect(azureController(context, req)).rejects.toThrowError(
      new InvalidParamError(validationErrorMessage)
    );
  });

  it("Schema Error scenario1", async () => {
    req.body.id = 1;
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });
});
