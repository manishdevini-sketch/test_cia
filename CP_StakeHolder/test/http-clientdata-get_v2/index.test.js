jest.mock("../../controller/StakeholderAnalysisController", () => ({
  getClientdetailsV2: jest.fn(),
}));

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

const { InternalError } = require("@cp/common");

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

const { getClientdetailsV2 } = require("../../controller/StakeholderAnalysisController");
const azureController = require("../../http-clientdata-get_v2/index");

describe("Test Case for http-clientdata-get_v2 GET Azure Func", () => {
  let context
  let req
  beforeEach(() => {
    context = { log: { error: jest.fn() }, done: jest.fn(), res: { status: {}, body: {} }, bindingData: {}, req: { params: {} },
    clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
    roles: ['EnterpriseAdmin_Editor_Access'] };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario - With data", async () => {
    getClientdetailsV2.mockResolvedValue(
      [{ clients: [{ clientName: "ABC", clientUid: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B' }] }
      ]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toHaveLength(1);
  });

  it("Success Scenario - null", async () => {
    getClientdetailsV2.mockResolvedValue(
      [{ clients: [] }
      ]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("Catch Block Error Handling with Status", async () => {
    getClientdetailsV2.mockResolvedValue(
      [{ clients: null }
      ]);
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
});
});
